import {SUPABASE_URL,SUPABASE_ANON_KEY} from "../config.js";
let client=null,user=null;
export async function initCloud(){
 if(!SUPABASE_URL||!SUPABASE_ANON_KEY)return {configured:false};
 try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");client=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data}=await client.auth.getSession();user=data.session?.user||null;return {configured:true,user}}catch(e){console.error(e);return {configured:false,error:e.message}}
}
export function cloudConfigured(){return !!client}
export function currentUser(){return user}
export async function signIn(email,password){if(!client)throw new Error("Сначала настрой Supabase в js/config.js.");const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;return user}
export async function signUp(email,password){if(!client)throw new Error("Сначала настрой Supabase в js/config.js.");const {data,error}=await client.auth.signUp({email,password});if(error)throw error;user=data.user;return data}
export async function signOut(){if(!client)return;const {error}=await client.auth.signOut();if(error)throw error;user=null}
export async function pushCloud(state){
 if(!client||!user)throw new Error("Войди в облачный аккаунт.");
 const {error}=await client.from("redline_data").upsert({user_id:user.id,payload:state,updated_at:new Date().toISOString()},{onConflict:"user_id"});
 if(error)throw error;
}
export async function pullCloud(){
 if(!client||!user)throw new Error("Войди в облачный аккаунт.");
 const {data,error}=await client.from("redline_data").select("payload").eq("user_id",user.id).maybeSingle();
 if(error)throw error;return data?.payload||null;
}
