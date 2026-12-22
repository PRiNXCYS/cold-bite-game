import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Updates from 'expo-updates';
import Svg, { Defs, LinearGradient, Stop, Rect, Path, Circle, Ellipse, G } from 'react-native-svg';

type Point = { x: number; y: number };
type Stage = 'search' | 'memory' | 'pass' | 'encounter' | 'escape' | 'choice' | 'done';
const NOTE: Point = { x: 470, y: 345 }, PASS: Point = { x: 620, y: 285 }, MONSTER: Point = { x: 750, y: 327 }, DOOR: Point = { x: 858, y: 238 }, INITIAL: Point = { x: 300, y: 400 };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export default function App() {
  const [started, setStarted] = useState(false);
  const [stage, setStage] = useState<Stage>('search');
  const [player, setPlayer] = useState<Point>(INITIAL);
  const [enemyHealth, setEnemyHealth] = useState(2);
  const [health, setHealth] = useState(100);
  const [message, setMessage] = useState('A voice scratches at the edge of your memory.');
  const [ending, setEnding] = useState('');
  const [updateReady, setUpdateReady] = useState(false);
  const [updateBusy, setUpdateBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;
    let active = true;
    Updates.checkForUpdateAsync().then(async (result) => {
      if (result.isAvailable) {
        await Updates.fetchUpdateAsync();
        if (active) setUpdateReady(true);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const applyUpdate = async () => {
    setUpdateBusy(true);
    try { await Updates.reloadAsync(); }
    catch { setUpdateBusy(false); }
  };

  const move = (dx: number, dy: number) => setPlayer((p) => ({ x: Math.max(225, Math.min(880, p.x + dx)), y: Math.max(215, Math.min(450, p.y + dy)) }));
  const holdMove = (dx: number, dy: number) => { if (timer.current) clearInterval(timer.current); move(dx, dy); timer.current = setInterval(() => move(dx, dy), 110); };
  const stopMove = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  const briefMessage = (text: string, next = '') => { setMessage(text); setTimeout(() => setMessage(next), 2200); };

  const interact = () => {
    if (stage === 'search' && distance(player, NOTE) < 125) { setStage('memory'); return; }
    if (stage === 'pass' && distance(player, PASS) < 125) { setStage('encounter'); setMessage('It moves when you stop looking at it.'); return; }
    if (stage === 'escape' && distance(player, DOOR) < 140) { setStage('choice'); return; }
    const target = stage === 'search' ? 'intake form' : stage === 'pass' ? 'security pass' : stage === 'escape' ? 'exit door' : '';
    briefMessage(target ? `Move closer to the ${target}.` : 'Keep moving. Find a way out.');
  };
  const morph = () => {
    if (stage !== 'encounter') { briefMessage('The mutation is still quiet.'); return; }
    if (distance(player, MONSTER) > 265) { briefMessage('Move closer before you strike.', 'It moves when you stop looking at it.'); return; }
    const left = enemyHealth - 1; setEnemyHealth(left); setHealth((h) => Math.max(62, h - 9));
    if (left <= 0) { setStage('escape'); setMessage('It recoils into the dark. The exit is open.'); }
    else setMessage('Your arm opens like a flower of bone. It hits. It hurts.');
  };
  const choose = (answer: 'voice' | 'silence') => { setEnding(answer === 'voice' ? 'You answer the voice. Somewhere beyond the clinic, someone answers back.' : 'You keep quiet. The thing inside you listens to the voice instead.'); setStage('done'); };
  const reset = () => { setStarted(true); setStage('search'); setPlayer(INITIAL); setEnemyHealth(2); setHealth(100); setMessage('A voice scratches at the edge of your memory.'); setEnding(''); };
  const objective = stage === 'search' || stage === 'memory' ? 'Read the intake form' : stage === 'pass' ? 'Find a security pass' : stage === 'encounter' ? 'Break through the creature' : stage === 'escape' ? 'Reach the clinic exit' : stage === 'choice' ? 'A voice is calling' : 'Chapter complete';
  const nearby = stage === 'search' ? distance(player, NOTE) < 125 : stage === 'pass' ? distance(player, PASS) < 125 : stage === 'escape' ? distance(player, DOOR) < 140 : false;

  return <SafeAreaProvider><SafeAreaView edges={['top','bottom','left','right']} style={styles.root}>
    <StatusBar hidden />
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 1000 570" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#27383b"/><Stop offset="1" stopColor="#17282b"/></LinearGradient>
        <LinearGradient id="floor" x1="0" y1="0" x2=".9" y2="1"><Stop offset="0" stopColor="#77847c"/><Stop offset="1" stopColor="#44534e"/></LinearGradient>
        <LinearGradient id="window" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#a1b9ae"/><Stop offset=".45" stopColor="#33494c"/><Stop offset="1" stopColor="#18272c"/></LinearGradient>
      </Defs>
      <Rect width="1000" height="570" fill="#122126"/>
      <Path d="M100 50 L880 50 L940 300 L680 410 L100 312Z" fill="url(#wall)"/>
      <Path d="M100 50L260 110V357L100 312Z" fill="#1b2c30"/><Path d="M260 110L880 50L940 300L680 410L260 357Z" fill="#26373a"/>
      <Path d="M135 319L680 405L944 300L974 442L374 552L105 435Z" fill="url(#floor)"/>
      <Path d="M178 373L827 463M275 343L908 408M232 477L817 368M394 522L908 336" fill="none" stroke="#c5c8b5" strokeOpacity=".12" strokeWidth="2"/>
      <Path d="M156 93L246 126V255L156 232Z" fill="url(#window)" stroke="#617675" strokeWidth="7"/><Path d="M199 108V243M156 165L246 188" stroke="#91a49a" strokeOpacity=".5" strokeWidth="4"/>
      <Path d="M450 88L595 76L602 169L451 189Z" fill="#192b2f" stroke="#5c706b" strokeWidth="5"/><Path d="M466 102L580 92L584 145L466 159Z" fill="#89988d"/><Path d="M477 113L527 108M477 123L559 116M477 134L544 128" stroke="#435b56" strokeWidth="3"/>
      <Path d="M767 114L886 108L903 275L769 303Z" fill="#101d21" stroke="#6c7c73" strokeWidth="7"/><Path d="M782 124L874 121L886 262L783 282Z" fill="#273438"/><Circle cx="863" cy="202" r="4" fill="#e4c988"/>
      <Path d="M751 177L925 155L943 333L764 359Z" fill="#d9d3a5" opacity=".09"/>
      <Path d="M300 235L431 252L458 274L320 251Z" fill="#b8b9a5"/><Path d="M320 251L458 274V289L321 267Z" fill="#566762"/><Path d="M330 268L348 271V335L330 333ZM431 284L450 287V346L431 344Z" fill="#33443f"/>
      <Path d="M288 235L421 252L442 265L310 249Z" fill="#d4d2bc"/><Path d="M299 221L428 238L437 254L306 238Z" fill="#bfc4b2"/><Path d="M307 216L421 231L428 240L309 226Z" fill="#f0ead3"/><Path d="M299 194L392 220L411 231L316 218Z" fill="#e8e2ca"/><Path d="M311 212L349 218L365 225L326 220Z" fill="#9eae9f"/>
      <Path d="M484 208L521 202L542 214L505 221Z" fill="#a6ae9f"/><Path d="M484 208L505 221V254L484 242Z" fill="#52645e"/><Path d="M505 221L542 214V246L505 254Z" fill="#718078"/><Path d="M550 233L626 222L634 229L558 242V294L634 280V229" fill="#41534d"/><Path d="M558 250L633 238V245L558 258ZM558 266L633 254V262L558 274ZM558 281L633 269V277L558 289" fill="#85928a"/>
      <Path d="M659 183L709 176L714 188L664 196V234L714 225V188" fill="#4c625b"/><Path d="M673 202L705 197V215L673 220Z" fill="#b84d43"/><Circle cx="684" cy="230" r="3" fill="#d1c89f"/>
      <Path d="M234 253L271 259V286L234 279Z" fill="#9a6559"/><Path d="M234 253L250 246L286 253L271 259Z" fill="#bb8271"/><Path d="M271 259L286 253V279L271 286Z" fill="#674a45"/>
      <Path d="M547 338L616 327L637 341L565 354Z" fill="#273935"/><Path d="M547 338L565 354V409L547 396ZM565 354L637 341V390L565 409Z" fill="#617067"/><Path d="M567 361L635 349V356L567 368Z" fill="#9a9f8d"/>
      {stage === 'search' && <G><Ellipse cx={NOTE.x} cy={NOTE.y + 23} rx="39" ry="13" fill="#17231f" opacity=".5"/><Path d={`M${NOTE.x-31} ${NOTE.y-8}L${NOTE.x+23} ${NOTE.y-18}L${NOTE.x+38} ${NOTE.y-3}L${NOTE.x-17} ${NOTE.y+9}Z`} fill="#e4dcc3"/><Path d={`M${NOTE.x-20} ${NOTE.y-5}L${NOTE.x+20} ${NOTE.y-12}M${NOTE.x-14} ${NOTE.y+1}L${NOTE.x+12} ${NOTE.y-4}`} stroke="#8e9688" strokeWidth="2"/><Circle cx={NOTE.x+34} cy={NOTE.y-21} r="14" fill="#d3a777"/></G>}
      {stage === 'pass' && <G><Ellipse cx={PASS.x} cy={PASS.y+19} rx="34" ry="11" fill="#162320" opacity=".55"/><Path d={`M${PASS.x-26} ${PASS.y-3}L${PASS.x+14} ${PASS.y-12}L${PASS.x+28} ${PASS.y}L${PASS.x-13} ${PASS.y+10}Z`} fill="#a8d8bd"/><Path d={`M${PASS.x-17} ${PASS.y-1}L${PASS.x+6} ${PASS.y-7}`} stroke="#477763" strokeWidth="3"/><Circle cx={PASS.x+17} cy={PASS.y-1} r="3" fill="#477763"/></G>}
      {stage === 'encounter' && <G>
        <Ellipse cx={MONSTER.x} cy={MONSTER.y+39} rx="64" ry="20" fill="#121c1c" opacity=".72"/>
        <Path d={`M${MONSTER.x-43} ${MONSTER.y+4}L${MONSTER.x-69} ${MONSTER.y+33}L${MONSTER.x-59} ${MONSTER.y+43}L${MONSTER.x-23} ${MONSTER.y+20}Z`} fill="#748477"/><Path d={`M${MONSTER.x+30} ${MONSTER.y+9}L${MONSTER.x+59} ${MONSTER.y+36}L${MONSTER.x+50} ${MONSTER.y+45}L${MONSTER.x+10} ${MONSTER.y+24}Z`} fill="#465951"/>
        <Path d={`M${MONSTER.x-32} ${MONSTER.y-4}L${MONSTER.x-25} ${MONSTER.y-48}L${MONSTER.x+15} ${MONSTER.y-55}L${MONSTER.x+34} ${MONSTER.y-19}L${MONSTER.x+25} ${MONSTER.y+22}L${MONSTER.x-18} ${MONSTER.y+27}Z`} fill="#819087"/>
        <Path d={`M${MONSTER.x-25} ${MONSTER.y-46}L${MONSTER.x-15} ${MONSTER.y-81}L${MONSTER.x-2} ${MONSTER.y-53}M${MONSTER.x+10} ${MONSTER.y-51}L${MONSTER.x+35} ${MONSTER.y-76}L${MONSTER.x+27} ${MONSTER.y-42}`} fill="#627269"/>
        <Path d={`M${MONSTER.x-25} ${MONSTER.y-35}L${MONSTER.x+22} ${MONSTER.y-42}L${MONSTER.x+29} ${MONSTER.y-20}L${MONSTER.x-27} ${MONSTER.y-14}Z`} fill="#293635"/><Path d={`M${MONSTER.x-17} ${MONSTER.y-26}L${MONSTER.x-4} ${MONSTER.y-28}M${MONSTER.x+8} ${MONSTER.y-30}L${MONSTER.x+20} ${MONSTER.y-32}`} stroke="#e99979" strokeWidth="5"/>
        <Path d={`M${MONSTER.x-12} ${MONSTER.y+23}L${MONSTER.x-15} ${MONSTER.y+52}L${MONSTER.x+3} ${MONSTER.y+53}L${MONSTER.x+9} ${MONSTER.y+25}M${MONSTER.x+12} ${MONSTER.y+22}L${MONSTER.x+19} ${MONSTER.y+48}L${MONSTER.x+35} ${MONSTER.y+44}L${MONSTER.x+24} ${MONSTER.y+17}`} fill="#59695f"/>
        <Rect x={MONSTER.x-32} y={MONSTER.y-94} width="64" height="5" rx="2" fill="#23302c"/><Rect x={MONSTER.x-32} y={MONSTER.y-94} width={(enemyHealth/2)*64} height="5" rx="2" fill="#d47c66"/>
      </G>}
      <G transform={`translate(${player.x} ${player.y})`}>
        <Ellipse cy="27" rx="35" ry="11" fill="#15201e" opacity=".6"/><Path d="M-17 7L-11 27L-2 28L1 9M4 8L7 27L18 26L16 4" fill="#364740"/>
        <Path d="M-19-20L14-25L24 1L-11 11L-25-1Z" fill="#b17d61"/><Path d="M-19-20L4-27L14-25L-11 11L-25-1Z" fill="#d49b78"/>
        <Path d="M-16-21L12-26L18-12L-12-7Z" fill="#e2b18c"/><Path d="M-15-25L-7-42L10-44L19-28L13-19L-12-18Z" fill="#324944"/><Path d="M-14-29L-5-45L8-44L14-32Z" fill="#597267"/><Circle cx="3" cy="-34" r="2" fill="#d7bd88"/>
        <Path d="M-17-19L-28-6L-23 0L-11-9M15-22L26-10L22-3L11-13" stroke="#d5a17f" strokeWidth="7"/>
      </G>
    </Svg>

    <View style={styles.topHud}>
      <View style={styles.brand}><View style={styles.brandBadge}><Text style={styles.brandLetters}>CB</Text></View><View><Text style={styles.brandName}>COLD BITE</Text><Text style={styles.brandSub}>STORY MODE · CHAPTER 01</Text></View></View>
      <View style={styles.hospitalPill}><View style={styles.liveDot}/><Text style={styles.hospitalName}>QUARANTINE CLINIC</Text><Text style={styles.time}>02:17 AM</Text></View>
      <View style={styles.healthBox}><View style={styles.healthHead}><Text style={styles.healthLabel}>HOST INTEGRITY</Text><Text style={styles.healthValue}>{health}%</Text></View><View style={styles.healthTrack}><View style={[styles.healthFill,{width:`${health}%`}]}/></View></View>
    </View>
    {updateReady && <Pressable onPress={applyUpdate} style={styles.updateNudge}><Text style={styles.updateNudgeText}>{updateBusy ? 'APPLYING UPDATE…' : 'UPDATE READY · TAP TO RESTART'}</Text><Text style={styles.updateArrow}>↻</Text></Pressable>}

    {started && <>
      <View style={styles.quest}><Text style={styles.questKicker}>CURRENT OBJECTIVE</Text><Text style={styles.questTitle}>{objective}</Text><Text style={styles.questSub}>{stage === 'encounter' ? 'Something borrowed your shape.' : stage === 'escape' ? 'The exit sign is still lit.' : 'Follow the patient’s scattered memories.'}</Text></View>
      <View style={styles.memoryTag}><Text style={styles.memoryEyebrow}>MEMORY FRAGMENT</Text><Text style={styles.memoryText}>{message || '…'}</Text></View>
      <View style={styles.pad}>
        <PadButton label="▲" onDown={() => holdMove(0,-17)} onUp={stopMove}/>
        <View style={styles.padRow}><PadButton label="◀" onDown={() => holdMove(-23,4)} onUp={stopMove}/><View style={styles.padCenter}><Text style={styles.padCenterText}>MOVE</Text></View><PadButton label="▶" onDown={() => holdMove(23,-4)} onUp={stopMove}/></View>
        <PadButton label="▼" onDown={() => holdMove(0,17)} onUp={stopMove}/>
      </View>
      <View style={styles.actionStack}>
        <Pressable onPress={morph} style={({pressed})=>[styles.actionButton,styles.morphButton,pressed&&styles.pressed]}><Text style={styles.actionGlyph}>✳</Text><Text style={styles.actionText}>MORPH</Text></Pressable>
        <Pressable onPress={interact} style={({pressed})=>[styles.actionButton,styles.interactButton,nearby&&styles.interactReady,pressed&&styles.pressed]}><Text style={styles.actionGlyph}>E</Text><Text style={styles.actionText}>{stage==='encounter'?'FACE IT':'INTERACT'}</Text></Pressable>
      </View>
      <View style={styles.chapterFoot}><Text style={styles.footText}>FIELD LOG 001</Text><Text style={styles.footText}>UNKNOWN HOST · 17% MEMORY SYNC</Text></View>
    </>}

    {!started && <View style={styles.titleScrim}>
      <View style={styles.titlePanel}><Text style={styles.kicker}>A LOW-POLY STORY ADVENTURE</Text><Text style={styles.title}>COLD<Text style={styles.titleAccent}> BITE</Text></Text>
        <Text style={styles.titleCopy}>A stranger’s memories flicker behind your eyes. The clinic is quiet. Something in the next room is learning how to breathe.</Text>
        <View style={styles.chapterMeta}><Text style={styles.chapterMetaMuted}>CHAPTER 01</Text><Text style={styles.chapterMetaMain}>THE WAKE-UP</Text><Text style={styles.chapterMetaMuted}>~ 8 MIN</Text></View>
        <Pressable onPress={()=>setStarted(true)} style={({pressed})=>[styles.startButton,pressed&&styles.pressed]}><Text style={styles.startText}>WAKE UP</Text><Text style={styles.startArrow}>↗</Text></Pressable><Text style={styles.controlHint}>LANDSCAPE · TOUCH CONTROLS</Text>
      </View>
      <View style={styles.quote}><Text style={styles.quoteTag}>RECOVERED FROM CLINIC LOG</Text><Text style={styles.quoteBody}>“If you can hear me, don’t let it learn your name.”</Text><Text style={styles.quoteBy}>— UNKNOWN</Text></View>
    </View>}

    {stage === 'memory' && <View style={styles.modalScrim}><View style={styles.dialog}><Text style={styles.dialogKicker}>PATIENT FILE · 02:03 AM</Text><Text style={styles.dialogTitle}>“That isn’t my reflection.”</Text><Text style={styles.dialogBody}>The patient was brought in after collapsing at a late-night sushi bar. No fever. No pulse irregularities. Just a strange, persistent taste of salt—and a shadow moving a half-second behind.</Text><Text style={styles.dialogNote}>A name flashes behind your eyes: <Text style={styles.dialogEm}>MARA.</Text></Text><Pressable onPress={()=>{setStage('pass');setMessage('The clinic pass is still in this room.');}} style={styles.dialogButton}><Text style={styles.dialogButtonText}>KEEP THE MEMORY</Text><Text style={styles.startArrow}>↗</Text></Pressable></View></View>}
    {stage === 'choice' && <View style={styles.modalScrim}><View style={styles.dialog}><Text style={styles.dialogKicker}>A VOICE THROUGH THE RADIO</Text><Text style={styles.dialogTitle}>Someone knows Mara.</Text><Text style={styles.dialogBody}>“Mara? If you’re alive, the east shelter is still open.” Your borrowed lungs tighten. You don’t know if the voice is calling to you—or to the person inside you.</Text><View style={styles.choiceRow}><Pressable onPress={()=>choose('voice')} style={styles.dialogButton}><Text style={styles.dialogButtonText}>ANSWER</Text><Text style={styles.startArrow}>↗</Text></Pressable><Pressable onPress={()=>choose('silence')} style={styles.quietButton}><Text style={styles.quietText}>STAY QUIET</Text></Pressable></View></View></View>}
    {stage === 'done' && <View style={styles.modalScrim}><View style={styles.dialog}><Text style={styles.dialogKicker}>CHAPTER COMPLETE · THE WAKE-UP</Text><Text style={styles.dialogTitle}>Outside, the snow is falling.</Text><Text style={styles.dialogBody}>{ending}</Text><View style={styles.nextChapter}><Text style={styles.nextKicker}>NEXT CHAPTER</Text><Text style={styles.nextName}>THE EAST SHELTER</Text><Text style={styles.nextCopy}>Find Mara’s voice. Learn what the creature remembers.</Text></View><Pressable onPress={reset} style={styles.dialogButton}><Text style={styles.dialogButtonText}>PLAY CHAPTER AGAIN</Text><Text style={styles.startArrow}>↻</Text></Pressable></View></View>}
  </SafeAreaView></SafeAreaProvider>;
}

function PadButton({label,onDown,onUp}:{label:string;onDown:()=>void;onUp:()=>void}) { return <Pressable onPressIn={onDown} onPressOut={onUp} style={({pressed})=>[styles.padButton,pressed&&styles.padPressed]}><Text style={styles.padArrow}>{label}</Text></Pressable>; }

const styles = StyleSheet.create({
  root:{flex:1,backgroundColor:'#132126',overflow:'hidden'},
  topHud:{position:'absolute',left:0,right:0,top:0,height:62,paddingHorizontal:'3%',flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:'rgba(8,16,19,.50)'},
  brand:{flexDirection:'row',alignItems:'center',gap:9},brandBadge:{width:33,height:33,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#86b69f',backgroundColor:'rgba(127,183,155,.12)'},brandLetters:{color:'#a5d7bc',fontSize:12,fontWeight:'800',letterSpacing:-1},brandName:{color:'#eff1e7',fontSize:13,fontWeight:'900',letterSpacing:2},brandSub:{color:'#9eafa8',fontSize:7,letterSpacing:1.05,marginTop:2},
  hospitalPill:{flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:12,paddingVertical:7,borderWidth:1,borderColor:'rgba(214,232,218,.17)',backgroundColor:'rgba(9,18,20,.45)'},liveDot:{width:6,height:6,borderRadius:3,backgroundColor:'#d77a66'},hospitalName:{color:'#e0e7df',fontSize:8,letterSpacing:1.1,fontWeight:'600'},time:{color:'#9baea5',fontSize:8,letterSpacing:.6,marginLeft:5},
  healthBox:{width:145,paddingHorizontal:10,paddingVertical:8,backgroundColor:'rgba(9,18,20,.56)',borderWidth:1,borderColor:'rgba(214,232,218,.16)'},healthHead:{flexDirection:'row',justifyContent:'space-between'},healthLabel:{color:'#abc0b5',fontSize:7,letterSpacing:.7},healthValue:{color:'#d3e7db',fontSize:8,fontWeight:'700'},healthTrack:{height:3,backgroundColor:'rgba(220,239,228,.15)',marginTop:7},healthFill:{height:3,backgroundColor:'#9bd8b8'},
  updateNudge:{position:'absolute',right:'3%',top:70,flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:11,paddingVertical:7,borderWidth:1,borderColor:'#a0d9bc',backgroundColor:'rgba(15,37,30,.94)'},updateNudgeText:{color:'#c6efd7',fontSize:8,letterSpacing:.7,fontWeight:'700'},updateArrow:{color:'#a0d9bc',fontSize:13},
  quest:{position:'absolute',left:'3%',top:78,width:217,padding:10,borderLeftWidth:2,borderLeftColor:'#9bd8b8',backgroundColor:'rgba(8,18,20,.68)'},questKicker:{color:'#9dc2af',fontSize:7,letterSpacing:1.35},questTitle:{color:'#f0f0e7',fontSize:12,fontWeight:'700',marginTop:5},questSub:{color:'#a8b5af',fontSize:8,marginTop:4},memoryTag:{position:'absolute',left:'3%',bottom:19,maxWidth:'43%',paddingHorizontal:11,paddingVertical:7,borderLeftWidth:2,borderLeftColor:'#c27e69',backgroundColor:'rgba(8,18,20,.62)'},memoryEyebrow:{color:'#d89a82',fontSize:7,letterSpacing:1.15},memoryText:{color:'#e5e8e0',fontSize:9,marginTop:4},
  pad:{position:'absolute',left:'3%',bottom:55,alignItems:'center',gap:3},padRow:{flexDirection:'row',alignItems:'center',gap:3},padButton:{width:39,height:33,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(13,28,28,.71)',borderWidth:1,borderColor:'rgba(214,235,220,.3)',borderRadius:7},padPressed:{backgroundColor:'rgba(145,199,169,.7)'},padArrow:{color:'#e0ece3',fontSize:17,fontWeight:'700'},padCenter:{width:42,height:31,justifyContent:'center',alignItems:'center'},padCenterText:{color:'rgba(220,237,226,.46)',fontSize:7,letterSpacing:1},
  actionStack:{position:'absolute',right:'4%',bottom:25,flexDirection:'row',gap:8,alignItems:'flex-end'},actionButton:{width:68,height:58,justifyContent:'center',alignItems:'center',gap:3,borderWidth:1,borderColor:'rgba(222,236,224,.34)',backgroundColor:'rgba(12,25,25,.77)',borderRadius:11},morphButton:{borderColor:'rgba(208,135,114,.5)',backgroundColor:'rgba(58,34,34,.73)'},interactButton:{backgroundColor:'rgba(16,39,33,.82)'},interactReady:{borderColor:'#a0dfbd',backgroundColor:'rgba(79,123,96,.82)'},actionGlyph:{color:'#e8e9df',fontSize:17,fontWeight:'800'},actionText:{color:'#d9e8dd',fontSize:7,letterSpacing:.6,fontWeight:'700'},pressed:{opacity:.74,transform:[{scale:.97}]},chapterFoot:{position:'absolute',right:'3%',bottom:6,flexDirection:'row',gap:13},footText:{color:'#b7c7bc',fontSize:6,letterSpacing:.8},
  titleScrim:{...StyleSheet.absoluteFill,justifyContent:'center',paddingHorizontal:'10%',backgroundColor:'rgba(4,11,14,.54)'},titlePanel:{width:'58%',maxWidth:500},kicker:{color:'#a8cfb8',fontSize:9,letterSpacing:2},title:{color:'#f1f0e7',fontSize:58,lineHeight:61,fontWeight:'900',letterSpacing:-2,marginTop:11},titleAccent:{color:'#9cd9b9'},titleCopy:{color:'#c0cac2',maxWidth:410,fontSize:11,lineHeight:17,marginTop:3},chapterMeta:{flexDirection:'row',alignItems:'center',gap:15,marginTop:19,marginBottom:10},chapterMetaMuted:{color:'#8ca197',fontSize:7,letterSpacing:1},chapterMetaMain:{color:'#dbe7de',fontSize:8,letterSpacing:1,fontWeight:'700'},startButton:{height:39,width:160,paddingHorizontal:13,flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:'#a0d9bc'},startText:{color:'#11241e',fontWeight:'900',letterSpacing:1.2,fontSize:9},startArrow:{color:'#14271f',fontSize:15,fontWeight:'700'},controlHint:{color:'#7f968a',fontSize:7,letterSpacing:1,marginTop:8},quote:{position:'absolute',right:'8%',bottom:'12%',width:210,paddingLeft:12,borderLeftWidth:1,borderLeftColor:'rgba(196,219,204,.43)'},quoteTag:{color:'#9fc4af',fontSize:7,letterSpacing:1.2},quoteBody:{color:'#dbe3da',fontFamily:'serif',fontStyle:'italic',fontSize:13,lineHeight:18,marginTop:7},quoteBy:{color:'#85998d',fontSize:7,marginTop:7,letterSpacing:.5},
  modalScrim:{...StyleSheet.absoluteFill,justifyContent:'center',alignItems:'center',backgroundColor:'rgba(4,10,12,.66)'},dialog:{width:'57%',maxWidth:500,paddingHorizontal:26,paddingVertical:22,backgroundColor:'rgba(17,31,31,.97)',borderWidth:1,borderColor:'rgba(178,216,194,.35)'},dialogKicker:{color:'#a4d2b8',fontSize:8,letterSpacing:1.4},dialogTitle:{color:'#eff1e8',fontSize:28,fontWeight:'800',marginTop:12,marginBottom:8},dialogBody:{color:'#b6c5bd',fontSize:11,lineHeight:17},dialogNote:{color:'#d3ddd3',fontSize:10,marginTop:13},dialogEm:{color:'#a5dfbf',fontWeight:'800',letterSpacing:1},dialogButton:{height:39,minWidth:156,paddingHorizontal:13,flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:'#a0d9bc',marginTop:18},dialogButtonText:{color:'#12251f',fontSize:8,fontWeight:'900',letterSpacing:.8},choiceRow:{flexDirection:'row',gap:8,alignItems:'center'},quietButton:{height:39,marginTop:18,paddingHorizontal:13,justifyContent:'center',borderColor:'rgba(191,216,200,.38)',borderWidth:1},quietText:{color:'#d2ded4',fontSize:8,fontWeight:'700',letterSpacing:.8},nextChapter:{marginTop:16,padding:11,borderLeftWidth:2,borderColor:'#a0d9bc',backgroundColor:'rgba(154,203,174,.08)'},nextKicker:{color:'#a4d2b8',fontSize:7,letterSpacing:1.2},nextName:{color:'#e7eee5',fontSize:13,fontWeight:'800',marginTop:4},nextCopy:{color:'#aebcb3',fontSize:9,marginTop:3},
});
