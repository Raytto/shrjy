export function publicSite() {
 const name=process.env.SHRJY_QA_DOMAIN||'tfgta.com';
 if(!['tfgta.com','shrjy.pangruitao.com'].includes(name))throw Error('Unknown game domain');
 return 'https://'+name;
}
