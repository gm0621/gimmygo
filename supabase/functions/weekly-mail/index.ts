import {createHandler} from './service.mjs';

Deno.serve(createHandler({env:(name:string)=>Deno.env.get(name)}));
