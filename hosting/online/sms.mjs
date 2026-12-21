import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
// Configure a dedicated verification scheme for this service.
export function aliyunSMS(env=process.env){
 const Credential=require('@alicloud/credentials').default;
 const api=require('@alicloud/dypnsapi20170525');
 const val=s=>env['SHRJY_SMS_'+s]||'';
 if(val('ENABLED')!=='true'||!val('ROLE_NAME')||!val('SIGN_NAME')||!val('TEMPLATE_CODE'))throw Error('SMS configuration incomplete');
 const schemeName=val('SCHEME_NAME');
 if(!schemeName)throw Error('SMS scheme is required');
 const cooldown=Math.min(600,Math.max(60,parseInt(val('CODE_COOLDOWN_SECONDS'))||60));
 const minutes=Math.min(15,Math.max(1,parseInt(val('CODE_TTL_MINUTES'))||5));
 const credential=new Credential({type:'ecs_ram_role',roleName:val('ROLE_NAME'),disableIMDSv1:true});
 const client=new api.default({credential,regionId:val('REGION_ID')||'cn-hangzhou',endpoint:'dypnsapi.aliyuncs.com',readTimeout:7000,connectTimeout:3000});
 return {
   cooldown,valid:minutes*60,
   async send(phoneNumber){
     const req=new api.SendSmsVerifyCodeRequest({schemeName,phoneNumber,countryCode:'86',signName:val('SIGN_NAME'),templateCode:val('TEMPLATE_CODE'),templateParam:JSON.stringify({code:'##code##',min:String(minutes)}),codeLength:6,codeType:1,duplicatePolicy:1,interval:cooldown,validTime:minutes*60,returnVerifyCode:false});
     const {body}=await client.sendSmsVerifyCode(req);
     if(!body?.success||body.code!=='OK')throw Object.assign(Error('SMS delivery failed'),{limited:/LIMIT|FREQUEN|CONTROL/.test(body?.code)});
   },
   async verify(phoneNumber,verifyCode){
     const {body}=await client.checkSmsVerifyCode(new api.CheckSmsVerifyCodeRequest({schemeName,phoneNumber,countryCode:'86',verifyCode,caseAuthPolicy:2}));
     return body?.success===true&&body.code==='OK'&&body.model?.verifyResult==='PASS';
   }
 };
}
