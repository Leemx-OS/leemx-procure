import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate,MAX_ACTIONS} from '../src/hosted.js';
const body={title:'Test purchase',vendor:'Fictional vendor',category:'Equipment',amount:'125.00',reason:'Demonstration purchase only.'};
const submit={role:'employee',path:'requests',body};
test('hosted replay supports complete workflow and isolated history',()=>{
 const created=evaluate({...submit,history:[]});
 const review={role:'manager',path:'requests/'+created.id+'/action',body:{action:'review'}};
 const approve={role:'finance',path:review.path,body:{action:'approve'}};
 assert.equal(evaluate({...approve,history:[submit,review]}).status,'approved');
 const result=evaluate({role:'employee',path:'requests/'+created.id,history:[submit,review,approve]});
 assert.equal(result.request.status,'approved');assert.equal(result.events.length,3);
 assert.throws(()=>evaluate({role:'employee',path:'requests/'+created.id,history:[]}),{status:404});
 assert.throws(()=>evaluate({role:'design',path:'requests/'+created.id,history:[submit]}),{status:404});
});
test('hosted replay rejects invalid roles, actions and excessive history',()=>{
 assert.throws(()=>evaluate({role:'admin',path:'dashboard',history:[]}),{status:400});
 assert.throws(()=>evaluate({role:'finance',path:'requests/5/action',body:{action:'approve'},history:[submit]}),{status:409});
 assert.throws(()=>evaluate({role:'employee',path:'dashboard',history:Array(MAX_ACTIONS+1).fill(submit)}),{status:400});
});
