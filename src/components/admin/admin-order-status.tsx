'use client';
import { useState } from 'react';
const options=[['CONFIRMED','تأیید سفارش'],['PICKED_UP','تحویل گرفته شد'],['PROCESSING','در حال شست‌وشو'],['READY_FOR_DELIVERY','آماده تحویل'],['DELIVERED','تحویل شده'],['CANCELLED','لغو سفارش']] as const;
export function AdminOrderStatus({id,status}:{id:string;status:string}){
 const [value,setValue]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 async function update(){if(!value)return;setBusy(true);setMessage('');try{const r=await fetch(`/api/admin/orders/${id}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:value})});const d=await r.json();if(!r.ok)throw new Error(d.error?.message??'خطا در تغییر وضعیت');setMessage('وضعیت به‌روزرسانی شد.');window.location.reload();}catch(e){setMessage(e instanceof Error?e.message:'خطای نامشخص');}finally{setBusy(false);}}
 const allowed=options.filter(([key])=>key!==status);
 return <div className="admin-status"><select value={value} onChange={e=>setValue(e.target.value)}><option value="">تغییر وضعیت...</option>{allowed.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><button disabled={!value||busy} onClick={update}>{busy?'...':'ثبت'}</button>{message&&<small>{message}</small>}</div>;
}
