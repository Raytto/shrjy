 // Templates carry meaning that is lost when a number is inserted between
 // two fragments, e.g. a challenge countdown or the payment for a drink.
 function phrase(t){
   const match=matchPhrase(t);
   if(match!==undefined)return match;
   let m;
   if((m=t.match(/^结构受损 (\d+%)$/)))return 'Structural damage '+m[1];
   if((m=t.match(/^([EFRTG]) 邀请 (.+) 同行$/)))return m[1]+' Invite '+m[2]+' along';
   if((m=t.match(/^走入蓝色站口，或按 ([EFRTG]) 进站$/)))return 'Walk through the blue entrance or press '+m[1];
   if((m=t.match(/^走入站口(?:或按 ([EFRTG]))?(?:\s+(\d+) 号线 · (.+))?$/)))
     return (m[1]?'Walk in or press '+m[1]:'Walk through the entrance')+(m[2]?'  Line '+m[2]+' · '+m[3]:'');
   if((m=t.match(/^(\d+) 条赛道\s*\/\s*成都$/)))return m[1]+' tracks / Chengdu';
   if((m=t.match(/^([\d.]+ (?:m|km)) · (?:最多 (\d+) 人|(\d+) 位电脑)$/)))return m[1]+' · '+(m[2]?'Up to '+m[2]:m[3]+' AI');
   if((m=t.match(/^(\d+) 圈$/)))return m[1]+(m[1]==='1'?' lap':' laps');
   if((m=t.match(/^赛场租车 \+¥(\d+)$/)))return 'Rent +¥'+m[1];
   if((m=t.match(/^租车 ¥(\d+)\/场$/)))return 'Rent ¥'+m[1]+'/race';
   if((m=t.match(/^合计 ¥(\d+)$/)))return 'Total ¥'+m[1];
   if((m=t.match(/^余额不足，需 (\d+) 元$/)))return 'Insufficient balance · ¥'+m[1]+' needed';
   if((m=t.match(/^报名 ¥(\d+)$/)))return 'Entry ¥'+m[1];
   if((m=t.match(/^可用 (¥[\d,]+)$/)))return 'Balance '+m[1];
   if(t==='欢迎，')return 'Welcome, ';
   if((m=t.match(/^跑腿送件\s+每单 (¥[\d,]+) 起$/)))return 'Deliveries from '+m[1];
   if((m=t.match(/^已击退 (\d+) 只异兽\s*·\s*已送达 (\d+) 单$/)))return 'Beasts defeated '+m[1]+' · Deliveries '+m[2];
   if((m=t.match(/^与 (\d+) 位电脑车手同场竞速。$/)))return 'Race against '+m[1]+' AI drivers.';
   if((m=t.match(/^(\d+ \/ \d+)\s*·\s*开赛扣 ¥(\d+)$/)))return m[1]+' · ¥'+m[2]+' at start';
   if((m=t.match(/^首位报名后 (\d+) 秒列队，全场可延长一次（(\d+) 秒）。空位由电脑补齐。$/)))return 'Grid forms '+m[1]+'s after the first sign-up. One '+m[2]+'s extension per race. AI fills open slots.';
   if((m=t.match(/^我要等人（延长 (\d+) 秒）$/)))return 'Wait for friends (+'+m[1]+'s)';
   if((m=t.match(/^已延长 (\d+) 秒$/)))return 'Extended by '+m[1]+'s';
   if((m=t.match(/^发车位 (\d+)\s*·\s*(手机|P) 查看报名$/)))return 'Grid '+m[1]+' · '+(m[2]==='P'?'P':'Phone')+' to view entry';
   if((m=t.match(/^距这里 ([\d.]+ (?:m|km)) · 开局自动集合，结束后回到出发处。$/)))return m[1]+' away · Travel to the start and back is automatic.';
   if((m=t.match(/^余额还差 ¥(\d+)，可先接一单跑腿。$/)))return 'Short by ¥'+m[1]+'. Earn more with a delivery.';
   if((m=t.match(/^等 (\d+) 位好友回应$/)))return 'Invites pending · '+m[1];
   if((m=t.match(/^已邀请 (\d+) 人$/)))return 'Invited · '+m[1];
   if((m=t.match(/^(✓ 已通过\s*)?第 (\d+) 门 · (\d+) m$/)))return (m[1]?'✓  ':'')+'Gate '+m[2]+' · '+m[3]+' m';
   if((m=t.match(/^(\d+) 米\s*·\s*(\d+) 道光门\s*·\s*(\d+) 人(.*)$/)))return m[1]+' m · '+m[2]+' gates · '+m[3]+' racers'+(m[4]?(' '+compose(m[4])):'');
   if((m=t.match(/^第 (\d+) 名\s*·\s*(\d+) \/ (\d+) 门\s*·\s*(.+)$/)))return 'Pos. '+m[1]+' · '+m[2]+'/'+m[3]+' gates · '+compose(m[4]);
   if((m=t.match(/^驾驶(.+?)沿发光箭头前进，依次穿过亮起的光门。漏门需折返补过。$/)))return compose(m[1])+' · Follow the arrows through each lit gate. Turn back if you miss one.';
   if((m=t.match(/^通过 (\d+) 门\s*·\s*极速 (.+)$/)))return m[1]+' gates · Top speed '+m[2];
   if((m=t.match(/^每份 (\d+) 金币\s*·\s*四番封顶$/)))return 'Base stake: '+m[1]+(m[1]==='1'?' coin':' coins')+' · 16× cap';
   if((m=t.match(/^底 (\d+)\s*余 (\d+) 张(.*)$/)))return 'Base '+m[1]+' · '+m[2]+' tiles left '+compose(m[3]);
   if((m=t.match(/^(\d+) \/ (\d+) 击退$/)))return m[1]+'/'+m[2]+' KOs';
   if((m=t.match(/^(\d+) 分$/)))return m[1]+(m[1]==='1'?' pt':' pts');
   if((m=t.match(/^(.*?)挑战\s*(\d+)\s*级\s*(?:(\d+)\s*秒后自动开启)?$/)))return (m[1]?compose(m[1])+' ':'')+'Wave '+m[2]+(m[3]?' in '+m[3]+'s':'');
   if((m=t.match(/^(.+?)\s*秒后自动开启$/)))return compose(m[1])+'s to start';
   if((m=t.match(/^前往\s*(.*?)\s*→$/)))return 'Go to '+m[1]+' →';
   if((m=t.match(/^(\d+)\s*组\s+(\d+)\s*\/\s*3\s*次/)))return 'Sets '+m[1]+' · '+m[2]+'/3 reps';
   if((m=t.match(/^(\d+)\s*组\s+(.+)$/)))return 'Sets '+m[1]+' · '+m[2].replace('转/分','rpm');
   if((m=t.match(/^心情 (\d+)\s+(\d+) 秒$/)))return 'Mood '+m[1]+' · '+m[2]+'s';
   if((m=t.match(/^(.+?)\s*买水\s+2 金币 · (.+?)(?:\s+(\d+) 秒)?$/)))return compose(m[1])+' Water · 2 coins · '+compose(m[2])+(m[3]?' · '+m[3]+'s':'');
   if((m=t.match(/^(.+?)回收\s+空瓶换金币 · 已捡 (\d+)$/)))return compose(m[1])+' Recycle · '+m[2]+' bottles';
   if((m=t.match(/^(.+?)\s*或移动起身\s+每 2 秒恢复 6 生命$/)))return m[1]+' or move to stand · +6 HP every 2s';
   if((m=t.match(/^(\d+)\s*连击$/)))return m[1]+'× combo';
   if((m=t.match(/^再游玩 (\d+) 秒即可传送$/)))return 'Travel available in '+m[1]+'s';
   if((m=t.match(/^移动冷却\s*[· ]*\s*(\d+)\s*(秒|s)$/)))return 'Travel in '+m[1]+'s';
   if((m=t.match(/^(\d+) 级装备与载具钥匙$/)))return 'Level '+m[1]+' gear and vehicle keys';
   if((m=t.match(/^(\d+)\s*试用$/)))return m[1]+' trial';
   if((m=t.match(/^(\d+)\s*金币$/)))return m[1]+' coins';
   if((m=t.match(/^(\d+)\s*秒$/)))return m[1]+'s';
   if((m=t.match(/^击退 (\d+)$/)))return 'KOs '+m[1];
   if((m=t.match(/^(.*)站\s*([A-F]\d?)\s*口/)))return m[1]+'站 · Exit '+m[2]+compose(t.slice(m[0].length));
   if((m=t.match(/^([A-Z]) 区\s*\/\s*龙泉山\s*\/\s*外港$/)))return m[1]+' 区 / Longquan Mountain / Harbor';
   return null
 }
 // Localize the presentation only. Network kit IDs, player names,
 // timestamps and match outcomes keep their original values.
 function matchPhrase(t){
   if(matchLabels.has(t))return matchLabels.get(t);
   let m;
   const item=name=>matchLabels.get(name)||name;
   if((m=t.match(/^精灵球 \+(\d+)\s*·\s*(.+)$/))){
     const total=m[2].match(/^现有 (\d+) 个$/);
     return 'Capture orbs +'+m[1]+' · '+(total?total[1]+' in bag':en(m[2]))
   }
   if((m=t.match(/^(.+?)子弹耗尽\s*·\s*(.+)$/)))return en(m[1])+' out of ammo · '+en(m[2]);
   if((m=t.match(/^已切换到\s*(.+?)(，请换弹)?$/)))return 'Switched to '+en(m[1])+(m[2]?' · Reload needed':'');
   if((m=t.match(/^拾取并切换到 (.+?)( · 装填中)?$/)))return 'Picked up and equipped '+en(m[1])+(m[2]?' · Reloading':'');
   if((m=t.match(/^((?:拾取|钓到) · .+?) · 已装备(.+?)(，请换弹)?$/)))return en(m[1])+' · Equipped '+en(m[2])+(m[3]?' · Reload needed':'');
   if((m=t.match(/^最多 (\d+) 人$/)))return 'Up to '+m[1];
   if((m=t.match(/^(\d+) 秒后重发$/)))return 'Retry in '+m[1]+'s';
   if((m=t.match(/^短信已发送，请在 (\d+) 分钟内验证$/)))return 'Code sent. Verify within '+m[1]+' min.';
   if((m=t.match(/^(.+?)\s*·\s*(\d+) \/ 8$/))&&matchLabels.has(m[1]))return item(m[1])+' · '+m[2]+' / 8';
   if((m=t.match(/^上衣颜色 (\d+)$/)))return 'Shirt color '+m[1];
   if((m=t.match(/^(铁|铜|银|金|翡翠|紫晶|赤金)杯 (\d+) 星$/)))return ({铁:'Iron',铜:'Bronze',银:'Silver',金:'Gold',翡翠:'Jade',紫晶:'Amethyst',赤金:'Crimson'})[m[1]]+' cup · '+m[2]+'★';
   if((m=t.match(/^(.+?)\s+(\d+) 星$/))&&matchLabels.has(m[1]))return item(m[1])+' '+m[2]+'★';
   if((m=t.match(/^(升星|晋段)进度 (\d+)%$/)))return (m[1]==='升星'?'Next star':'Next rank')+' '+m[2]+'%';
   if((m=t.match(/^(\d+) 胜 \/ (\d+) 场(.*)$/)))return m[1]+' wins / '+m[2]+' played'+(m[3]?' · Rank shield':'');
   if((m=t.match(/^单排 · (\d+) 场$/)))return 'Solo · '+m[1]+(m[1]==='1'?' match':' matches');
   if((m=t.match(/^真人 (\d+) · AI (\d+)$/)))return 'Players '+m[1]+' · AI '+m[2];
   if((m=t.match(/^淘汰 (\d+) · 异兽 (\d+)$/)))return m[1]+' kills · '+m[2]+' beasts';
   if((m=t.match(/^存活 (\d+:\d+)(?:\s*\/\s*淘汰 (\d+)\s*\/\s*清剿异兽 (\d+))?$/)))return 'Time '+m[1]+(m[2]?' · '+m[2]+' kills · '+m[3]+' beasts':'');
   if((m=t.match(/^前 (\d+) 名$/)))return 'Top '+m[1];
   if((m=t.match(/^([+−-]?\d+) 分\s*·\s*(.+)$/)))return m[1]+' pts · '+(matchPhrase(m[2])||compose(m[2]));
   if((m=t.match(/^(.+?) 击倒了 (.+)$/)))return m[1]+' eliminated '+m[2];
   if((m=t.match(/^(.+?) · (圈外|异兽|提前离场|被击倒)$/)))return m[1]+' · '+(m[2]==='异兽'?'Beast':item(m[2]));
   if((m=t.match(/^异兽 (\d+)$/)))return 'Beasts '+m[1];
   if((m=t.match(/^护甲 (\d+)$/)))return 'Armor '+m[1];
   if((m=t.match(/^保护 (\d+) s$/)))return 'Safe '+m[1]+' s';
   if((m=t.match(/^清剿 (\d+) \/ (\d+)$/)))return 'Kills '+m[1]+'/'+m[2];
   if((m=t.match(/^送达 (\d+) 单$/)))return 'Delivered '+m[1];
   if((m=t.match(/^耐久 (\d+)$/)))return 'HP '+m[1];
   if((m=t.match(/^\/ (\d+) 存活$/)))return '/ '+m[1]+' alive';
   if((m=t.match(/^第 (\d+) 圈 · (缩小中|等待收缩)$/)))return 'Zone '+m[1]+(m[2]==='缩小中'?' · Closing':' · Wait');
   if((m=t.match(/^(回圈|标记|进圈|离地) (\d+) m$/)))return ({回圈:'Return',标记:'Pin',进圈:'Zone',离地:'Alt.'})[m[1]]+' '+m[2]+' m';
   if((m=t.match(/^(?:(空格|[AX])\s+)?(跳机 · (\d+)s|开伞)$/)))return (m[1]?(m[1]==='空格'?'Space':m[1])+' · ':'')+(m[3]?'Jump '+m[3]+'s':'Open chute');
   if((m=t.match(/^(快捷键|背包) (\d+)(?:\s+(.+))?$/)))return (m[1]==='快捷键'?'Hotkey ':'Bag ')+m[2]+(m[3]?' · '+(matchPhrase(m[3])||compose(m[3])):'');
   if((m=t.match(/^(.+?) · (精制|稀有|史诗|传说)(.*)$/)))return item(m[1])+' · '+item(m[2])+m[3].replace(/　/g,' ');
   if((m=t.match(/^(展开|收起)背包 0$/)))return item(m[1]+'背包')+' · 0';
   if((m=t.match(/^未装备(头盔|防弹衣|背包)$/)))return item(m[1])+' · None';
   if((m=t.match(/^Lv\.(\d+)\s+\+(\d+) 格$/)))return 'Lv.'+m[1]+'  +'+m[2];
   if((m=t.match(/^装备后增加 (\d+) 格收纳空间$/)))return 'Equip for '+m[1]+' extra slots.';
   if((m=t.match(/^耐久 (\d+) \/ (\d+)\s+减免 (\d+)% (头部|身体)伤害$/)))return m[1]+'/'+m[2]+' HP · −'+m[3]+'% '+(m[4]==='头部'?'head':'body')+' damage';
   if((m=t.match(/^使用可恢复 (\d+) 点生命\s+剩余 (\d+)$/)))return 'Heals '+m[1]+' HP · '+m[2]+' left';
   if((m=t.match(/^([\d.]+) 米\s+(搬走|拾取|×\d+)$/)))return m[1]+' m · '+(m[2]==='搬走'?'Lift':m[2]==='拾取'?'Loot':m[2]);
   if((m=t.match(/^(?:拾取|抄起) (.+?)( ×\d+| Lv\.\d+)?$/))&&matchLabels.has(m[1]))return (t.startsWith('拾取')?'Take ':'Lift ')+item(m[1])+(m[2]||'');
   if((m=t.match(/^(拾取|钓到) · (.+?)( × \d+)?$/)))return (m[1]==='拾取'?'Looted':'Caught')+' · '+item(m[2])+(m[3]||'');
   if((m=t.match(/^附近 (\d+) 件\s+选择拾取$/)))return 'Choose loot · '+m[1]+' nearby';
   if((m=t.match(/^(等咬钩 ·|已挂饵 ·|收线！) ([\d.]+s)$/)))return (m[1]==='等咬钩 ·'?'Waiting':m[1]==='已挂饵 ·'?'Baited':'Reel in!')+' '+m[2];
   if((m=t.match(/^([RB]) 换弹$/)))return m[1]+' Reload';
   if((m=t.match(/^弹匣 \/ 储备\s+(.+)$/)))return 'Loaded / reserve · '+item(m[1]);
   if((m=t.match(/^弹匣已空，(.+)$/)))return 'Empty · '+item(m[1]);
   if((m=t.match(/^缺少(.+?)(，拾取后再换弹)?$/))&&matchLabels.has(m[1]))return (m[2]?'Find '+item(m[1])+' to reload.':'Need '+item(m[1]));
   if((m=t.match(/^(.+?)\s+(\d+) \/ (\d+)\s+储备 (\d+)\s+换弹 ([\d.]+) 秒$/)))return item(m[1])+' · '+m[2]+'/'+m[3]+' · '+m[4]+' spare · '+m[5]+'s reload';
   if((m=t.match(/^适用(?:武器)?\s+(.+?)(?:\s+每格最多 (\d+))?$/)))return m[1].split('、').map(item).join(', ')+(m[2]?' · '+m[2]+'/slot':'')
 }
