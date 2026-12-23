import { Client, Databases, ID, Query } from "node-appwrite";

/*
Required Function environment variables:
APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, APPWRITE_DATABASE_ID,
PROPOSALS_COLLECTION_ID, INVITATIONS_COLLECTION_ID, RESPONSES_COLLECTION_ID.
Enable JWT forwarding and pass X-Appwrite-User-JWT from the frontend.
*/
export default async ({ req, res, log, error }) => {
  try {
    const env = process.env;
    const endpoint=env.APPWRITE_ENDPOINT, project=env.APPWRITE_PROJECT_ID, key=env.APPWRITE_API_KEY;
    const database=env.APPWRITE_DATABASE_ID;
    const ids={proposal:env.PROPOSALS_COLLECTION_ID,invitation:env.INVITATIONS_COLLECTION_ID,responses:env.RESPONSES_COLLECTION_ID};
    if (![endpoint,project,key,database,...Object.values(ids)].every(Boolean))
      return res.json({ok:false,message:"Function environment is incomplete."},500);
    const body=req.bodyJson||{};
    const jwt=req.headers["x-appwrite-user-jwt"];
    let user=null;
    if(jwt){
      const verify=await fetch(`${endpoint}/account`,{headers:{"X-Appwrite-Project":project,"X-Appwrite-JWT":jwt}});
      if(verify.ok) user=await verify.json();
    }
    const client=new Client().setEndpoint(endpoint).setProject(project).setKey(key);
    const db=new Databases(client);
    const owner=()=>{if(!user?.$id)throw Error("Please sign in again to continue.");};
    const validId=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
    const collection=k=>ids[k];
    if(body.action==="createProposal"||body.action==="createInvitation"){
      owner();
      const kind=body.action==="createProposal"?"proposal":"invitation", d=body;
      if(!String(d.recipientName||"").trim())throw Error("Recipient name is required.");
      const data={creatorId:user.$id,recipientName:String(d.recipientName).slice(0,90),title:String(d.title||"").slice(0,140),status:"pending",createdAt:new Date().toISOString()};
      if(kind==="proposal"){
        if(String(d.message||"").trim().length<10)throw Error("Please write a little more in your message.");
        data.message=String(d.message).slice(0,5000);
      }else{
        if(!Array.isArray(d.foods)||d.foods.length!==4||d.foods.some(x=>!String(x).trim()))throw Error("Exactly four food choices are required.");
        Object.assign(data,{location:String(d.location||"").slice(0,220),mapsUrl:String(d.mapsUrl||"").slice(0,500),date:String(d.date||"").slice(0,20),time:String(d.time||"").slice(0,20),note:String(d.note||"").slice(0,2500),foods:d.foods.map(x=>String(x).slice(0,90))});
      }
      const doc=await db.createDocument(database,collection(kind),ID.unique(),data);
      return res.json({ok:true,id:doc.$id});
    }
    if(body.action==="getPublic"){
      if(!["proposal","invitation"].includes(body.kind)||!validId(body.id))throw Error("Invalid share link.");
      const doc=await db.getDocument(database,collection(body.kind),body.id);
      if(doc.status==="responded")throw Error("This invitation has already received a response.");
      const record=body.kind==="proposal"
        ? {$id:doc.$id,recipientName:doc.recipientName,title:doc.title,message:doc.message}
        : {$id:doc.$id,recipientName:doc.recipientName,title:doc.title,location:doc.location,mapsUrl:doc.mapsUrl,date:doc.date,time:doc.time,note:doc.note,foods:doc.foods};
      return res.json({ok:true,record});
    }
    if(body.action==="respond"){
      if(!["proposal","invitation"].includes(body.kind)||!validId(body.id)||!["accepted","declined"].includes(body.response))throw Error("Invalid response.");
      const doc=await db.getDocument(database,collection(body.kind),body.id);
      if(doc.status==="responded")throw Error("This link has already received a response.");
      const food=body.kind==="invitation"?String(body.food||""):"";
      if(body.kind==="invitation"&&(!Array.isArray(doc.foods)||!doc.foods.includes(food)))throw Error("Choose one of the listed food options.");
      await db.createDocument(database,ids.responses,ID.unique(),{creatorId:doc.creatorId,recordId:doc.$id,kind:body.kind,recipientName:String(body.recipientName||"").slice(0,90),response:body.response,food,createdAt:new Date().toISOString()});
      await db.updateDocument(database,collection(body.kind),doc.$id,{status:"responded"});
      return res.json({ok:true});
    }
    if(body.action==="list"){
      owner();
      if(!["proposal","invitation","responses"].includes(body.kind))throw Error("Invalid list type.");
      const docs=await db.listDocuments(database,collection(body.kind),[Query.equal("creatorId",user.$id),Query.orderDesc("$createdAt"),Query.limit(100)]);
      return res.json({ok:true,records:docs.documents});
    }
    return res.json({ok:false,message:"Unknown action."},400);
  }catch(e){error(e.message);return res.json({ok:false,message:e.message||"Unexpected server error."},400);}
};