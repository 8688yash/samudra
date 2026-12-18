/* Place curated course-note lessons inside their matching knowledge-centre topics. */
(()=>{'use strict';
const H=window.SAMUDRA_HIERARCHIES||{},A=window.SAMUDRA_ARTICLES||{},K=window.SAMUDRA_KNOWLEDGE||{};
const makeTree=name=>{if(H[name])return H[name];const a=A[name];if(!a)return null;H[name]={intro:a.lead||`Study ${name} using the topic map and current approved references.`,nodes:(a.sections||[]).map(([title,content])=>({title,summary:content.slice(0,190),content,children:[]})),references:a.references||[]};return H[name]};
const add=(target,title,nodes)=>{if(!nodes?.length)return;const tree=makeTree(target);if(!tree)return;tree.nodes||=[];const exists=tree.nodes.find(n=>n.title===title);const children=exists?.children||[];for(const n of nodes)if(!children.some(x=>x.title===n.title))children.push(n);if(!exists)tree.nodes.push({title,summary:`${nodes.length} study topics`,content:title,children})};
const byPrefix=(nodes,prefix)=>nodes?.find(n=>n.title.startsWith(prefix));
const sem=H['Seafarer Study Notes · Semester III']?.nodes||[];
const all=window.SAMUDRA_LOCAL_TOPIC_NOTES||[];
const passage='Passage Planning & Bridge Watch',anchor='Anchoring & Ground Tackle',celestial='Celestial Navigation & Sextant',stability='Ship Stability & Loading Fundamentals',cargo='Cargo Operations & Dangerous Goods Awareness',deck='Deck Machinery & Mooring Safety',nav='Navigation Instruments & Position Fixing',radar='Radar & ARPA',compass='Compass, Gyro & Magnetic Error',ais='AIS & LRIT',ship='Ship Construction & Watertight Integrity',engine='Engine Room & Propulsion Systems';

const fromSemBridge=byPrefix(sem,'Bridge watchkeeping');if(fromSemBridge)add(passage,'Watch organization, pilotage and bridge resource management',fromSemBridge.children);
const fromSemAnchor=byPrefix(sem,'Anchor watch');if(fromSemAnchor)add(anchor,'Anchor watch, cable handling and dragging response',fromSemAnchor.children);
const fromSemCel=byPrefix(sem,'Celestial navigation');if(fromSemCel)add(celestial,'Celestial lines of position and meridian altitude',fromSemCel.children);
const fromSemStab=byPrefix(sem,'Ship stability foundations');if(fromSemStab)add(stability,'Stability fundamentals and onboard limits',fromSemStab.children);
const fromSemCargo=byPrefix(sem,'Cargo handling and seamanship');if(fromSemCargo){const cargoItems=fromSemCargo.children.filter(n=>n.title.startsWith('Cargo plan'));const deckItems=fromSemCargo.children.filter(n=>!cargoItems.includes(n));add(cargo,'Cargo planning and ship-shore coordination',cargoItems);add(deck,'Ropes, mooring and deck-work safety',deckItems)}
for(const [prefix,target,title] of [
 ['Tank soundings and liquid quantity checks',cargo,'Tank soundings and quantity records'],
 ['Cargo stowage and seamanship',cargo,'Cargo stowage and securing'],
 ['Ropes, hawsers and line-handling basics',deck,'Ropes, hawsers and line handling'],
 ['Ship stability · free surface and liquid shifts',stability,'Free-surface correction and slack tanks'],
 ['Celestial navigation · line of position',celestial,'Celestial line of position and sight reduction'],
 ['Engine-room auxiliary · reciprocating air compressor',engine,'Reciprocating air compressor']
]){const n=sem.find(x=>x.title.startsWith(prefix));if(n)add(target,title,[n])}

const getGroup=prefix=>byPrefix(all,prefix);
const p=getGroup('Voyage planning and bridge watch');if(p)add(passage,'Voyage appraisal, lookout and bridge team',p.children);
const r=getGroup('Radar, ARPA and target plotting');if(r)add(radar,'Radar observations, manual plotting and ARPA',r.children);
const sensors=getGroup('Gyro compass, GNSS, AIS and VDR');if(sensors){for(const n of sensors.children||[]){if(n.title.startsWith('Gyro'))add(compass,'Gyro compass system and repeater checks',[n]);else if(n.title.startsWith('AIS'))add(ais,'AIS information and limitations',[n]);else add(nav,'GNSS and voyage data recorder',[n])}}
const cg=getGroup('Cargo planning, heavy lifts and cargo securing');if(cg)add(cargo,'Port rotation, heavy lifts and cargo securing',cg.children);
const st=getGroup('Stability, loadicator and hull-girder strength');if(st)add(stability,'Loadicator, inclining experiment and hull strength',st.children);
const sc=getGroup('Ship construction · introductory Semester II lesson');if(sc)add(ship,'Ship construction, welded joints and structural continuity',sc.children);
const en=getGroup('Marine engineering and deck machinery');if(en)add(engine,'Air systems, fresh-water generation and steering gear',en.children);

const refs={
 [passage]:[['IMO voyage planning guidelines A.893(21)','https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/AssemblyDocuments/A.893%2821%29.pdf'],['IMO navigation event records A.916(22)','https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/AssemblyDocuments/A.916%2822%29.pdf'],['IMO COLREG overview','https://www.imo.org/en/about/conventions/pages/colreg.aspx'],['IMO hours of work and rest','https://www.imo.org/en/ourwork/humanelement/pages/seafarers-hours-of-work-and-rest.aspx']],
 [cargo]:[['IMO cargoes and cargo securing','https://www.imo.org/en/ourwork/safety/pages/cargoes.aspx'],['IMO current publications','https://www.imo.org/en/publications/pages/currentpublications.aspx']],
 [stability]:[['IMO ship design and stability','https://www.imo.org/en/ourwork/safety/pages/shipdesignandstability-default.aspx'],['IMO SOLAS overview','https://www.imo.org/en/about/conventions/pages/international-convention-for-the-safety-of-life-at-sea-%28solas%29%2C-1974.aspx']],
 [nav]:[['US government GPS system overview','https://www.gps.gov/systems/gps/'],['IMO VDR performance standard A.861(20)','https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/AssemblyDocuments/A.861%2820%29.pdf']],
 [ship]:[['IMO ship design and stability','https://www.imo.org/en/ourwork/safety/pages/shipdesignandstability-default.aspx']],
 [engine]:[['IMO SOLAS overview','https://www.imo.org/en/about/conventions/pages/international-convention-for-the-safety-of-life-at-sea-%28solas%29%2C-1974.aspx']]
};
for(const [name,items] of Object.entries(refs)){const tree=makeTree(name);if(tree)tree.references=[...(tree.references||[]),...items.map(([label,url])=>({label,url}))]}

if(K.collections)K.collections=K.collections.filter(c=>!['Seafarer Study Notes · Semester III','Maritime Notes · Local Study Archive'].includes(c.name));
delete H['Seafarer Study Notes · Semester III'];delete H['Maritime Notes · Local Study Archive'];
if(K.sources){delete K.sources['Seafarer Study Notes · Semester III'];delete K.sources['Maritime Notes · Local Study Archive']}
})();
