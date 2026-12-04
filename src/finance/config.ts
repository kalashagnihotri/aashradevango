import type {CollectionConfig} from 'payload'
const isFinance = ({req}: any) => ['admin','finance'].includes(req.user?.role)
export const financeCollections: CollectionConfig[] = [{
 slug:'giving-policy', labels:{singular:'Sandbox giving policy',plural:'Sandbox giving policies'},
 admin:{group:'Finance',useAsTitle:'scope',description:'Controls the local INR simulator. Finance desk: /finance-office'},
 access:{admin:isFinance,read:isFinance,update:isFinance,create:()=>false,delete:()=>false},
 versions:{maxPerDoc:30},
 fields:[{name:'scope',type:'text',unique:true,defaultValue:'Local sandbox',admin:{readOnly:true},access:{update:()=>false}},
 {name:'oneTime',type:'checkbox',label:'Enable domestic test gifts',defaultValue:true},
 {name:'recurring',type:'checkbox',label:'Enable simulated monthly giving',defaultValue:true}],
}]
