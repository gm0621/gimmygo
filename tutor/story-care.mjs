import {watchCare} from './care.mjs?v=76';
import {fromReview} from './care-plan.mjs?v=76';
import {english} from '../classroom/english.mjs?v=20';
import {math} from '../classroom/math.mjs?v=20';
import {solution} from '../classroom/tools.mjs?v=20';

// Story chapters and the review notebook share the same topic IDs.
export function storyCare(anchor,context,id,stop){
  const numbers=context.subject==='math';
  const row=(numbers?math:english).find(t=>t[0]===id);
  if(!row)return;
  const [,topic,hint,why,,...examples]=row;
  const current={prompt:context.prompt,voice:context.english,tip:context.rule||hint,pieces:context.pieces};
  const others=fromReview({examples,why},numbers?i=>solution(id,i):null);
  return watchCare(anchor,{...context,topic},{current,others},stop);
}
