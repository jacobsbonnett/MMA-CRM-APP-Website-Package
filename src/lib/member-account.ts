export type MemberAccount = {
 announcements?:{id:string;title:string;body:string}[];
 enrollment?:{mode:"unlimited"|"single";discipline:string|null;is_active:boolean}|null;
 calendar?:{title:string;startsAt:string;location:string|null;discipline:string;kind:string}[];
  planName:string|null; membershipStatus:string; monthlyAmountCents:number|null; currency:string;
  nextBillingDate:string|null; autopay:boolean|null; paymentMethod:string|null;
  billingConfigured:boolean; billingOwner:"member"|"guardian"; demo:boolean;
  nextClass:{title:string;startsAt:string;location:string|null;discipline:string}|null;
};
export const emptyMemberAccount:MemberAccount={planName:null,membershipStatus:"Not connected",monthlyAmountCents:null,currency:"USD",nextBillingDate:null,autopay:null,paymentMethod:null,billingConfigured:false,billingOwner:"member",demo:false,nextClass:null};
export function demoMemberAccount():MemberAccount {
  const date=new Date();date.setUTCDate(date.getUTCDate()+1);date.setUTCHours(1,0,0,0);
  return {...emptyMemberAccount,enrollment:{mode:"unlimited",discipline:null,is_active:true},planName:"Monthly academy membership",membershipStatus:"Preview membership",demo:true,nextClass:{title:"BJJ Fundamentals",startsAt:date.toISOString(),location:"Sample academy schedule",discipline:"Brazilian Jiu-Jitsu"}};
}
export function membershipPrice(account:MemberAccount) {return account.monthlyAmountCents===null ? "Price to be confirmed" : new Intl.NumberFormat("en-US",{style:"currency",currency:account.currency}).format(account.monthlyAmountCents/100);}
