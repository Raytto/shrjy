"""Local regression. Requires the map toolchain, no network or game files."""
import contextlib
import io
import json
import sys
from pathlib import Path
import tempfile
import unittest

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
import shapely as sh

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'/'chengdu'))
import height_sources as h


def as_peer(points,heights,tags,kinds,train):
    x=np.array(points,dtype=float)
    return h.analogues(x,np.zeros_like(x),np.full_like(x,410),np.ones_like(x),
                        np.asarray(kinds),np.asarray(tags),np.asarray(heights),
                        np.asarray(train,dtype=bool))


def tagged_fixture(n=40):
    i=np.arange(n)
    heights=np.where(i%4==0,28.,26.)
    tags=np.where(i%7==0,1,0)
    tags[-3:]=[2,3,2]
    heights[-3:]=[8,92,180]
    return pa.table(dict(key=i,id=200+i,x8=i*104,z8=i*10,kind=np.full(n,2),
          area=np.full(n,617),ratio=np.ones(n),source=tags,cm=heights*100,
          cnbh=np.full(n,15.),cmab=np.full(n,23.),cmab_iou=np.full(n,.58),
          cbmf=np.full(n,27.),cbmf_iou=np.full(n,.81)))


class HeightMatching(unittest.TestCase):
    def test_tower_requires_training_tags_and_matching_profile(self):
        n=10
        t=pa.table(dict(x8=np.arange(n)*410,z8=np.zeros(n),kind=[3]*8+[1,3],
            area=[1500]*9+[120],ratio=np.full(n,1.12),source=[0]*5+[2]*5,
            cm=[9100,9000,9500,9000,9200]+[2900]*5,cnbh=np.full(n,35.)))
        empty=np.zeros(n,dtype=bool)
        self.assertTrue(np.isnan(h.tower_analogues(t,empty)[:,0]).all())
        roof,weight,repeat=h.tower_analogues(t,~empty).T
        self.assertTrue(90<=roof[5]<=95 and repeat[5] and weight[5]>.3)
        self.assertTrue(np.isnan(roof[8:]).all())

    def test_axes(self):
        self.assertTrue(np.allclose(h.geo(0,0),(104.073,30.5425)))
        self.assertTrue(np.allclose(h.geo(955.4,1096),(104.083,30.5325)))

    def test_alignment_detects_shift_and_sparse_controls(self):
        i=np.arange(243)*60
        p=sh.box(i,0,i+20,20)
        q=sh.box(i+2,-1,i+22,19)
        m=h.registration(p,q)
        self.assertEqual(m['controls'],243)
        self.assertEqual(m['median_residual_xz_m'],[-2,1])
        with self.assertRaisesRegex(ValueError,'datum'):
            h.registration(p,sh.box(i-9,0,i+11,20))
        with self.assertRaisesRegex(ValueError,'Too few'):
            h.registration(p[:23],q)

    def test_podium_and_courtyard_do_not_match(self):
        p=np.array([sh.box(0,0,10,10),sh.box(120,0,130,10),sh.box(302,4,313,15)])
        q=np.array([sh.box(-1,0,9,10),sh.box(-.6,0,9.4,10),sh.box(100,-20,150,30),
                    sh.difference(sh.box(300,0,316,18),sh.box(301,2,315,16))])
        m=h.overlap(p,q,np.array([8.,74.,52.,92.]))
        self.assertEqual(m[0,0],74)
        self.assertGreater(m[0,1],.88)
        self.assertTrue(np.isnan(m[1:,0]).all())
        self.assertTrue(np.isnan(h.overlap(p,q[:0],np.empty(0))[:,0]).all())

    def test_sparse_labels_wrong_use_and_distant_neighbours(self):
        vals=as_peer([0,18,19,951,21],[34,90,42,81,106],
                       [0,3,2,2,2],[2,2,2,2,5],[1,1,1,1,1])[:,0]
        self.assertEqual(vals[1],34)
        self.assertEqual(vals[2],34)
        self.assertTrue(np.isnan(vals[3:]).all())
        vals=as_peer([1,2],[24,12],[2,3],[2,2],[1,1])
        self.assertTrue(np.isnan(vals[:,0]).all())

    def test_hidden_heights_not_in_training(self):
        v=tagged_fixture()
        n=len(v)
        hold=np.arange(n)%4==1
        old=v['cm'].to_numpy().copy()
        old[hold]=17500
        altered=v.set_column(v.column_names.index('cm'),'cm',pa.array(old))
        def predict(data):
            a=h.bases(data)[1](~hold)
            return h.fuse(data,a,~hold)[0]
        np.testing.assert_allclose(predict(v)[hold],predict(altered)[hold],equal_nan=True)
        cross=h.validate_blocks(v)
        self.assertEqual(cross['height']['total']+cross['levels']['total'],n-3)

    def test_export_never_replaces_tags_or_levels(self):
        v=tagged_fixture()
        with tempfile.TemporaryDirectory() as directory:
            folder=Path(directory)
            report,peers,hold=h.bases(v)
            with contextlib.redirect_stdout(io.StringIO()):
                h.export(v,peers,hold,report,folder)
            out=pq.read_table(folder/'heights.parquet')
            self.assertEqual(out['id'].to_pylist(),[237,238,239])
            self.assertTrue(all(20<m<36 for m in out['height_m'].to_pylist()))
            self.assertTrue(all(0<=m<=1 for m in out['confidence'].to_pylist()))
            json.dumps(report,allow_nan=False)


if __name__=='__main__':
    unittest.main()
