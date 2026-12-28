// 3D exercise pictures. Made by scripts/figures: scenes.js (poses and equipment) -> render.py (Blender) -> pack.sh (assets/figures).
// Each picture is a figure plus a mask of the trained muscle; the mask is filled with the app's color (--c).
(()=>{
// exercise -> picture number
const FIG={
  "barbell-bench-press":0,"incline-barbell-bench-press":1,"decline-barbell-bench-press":2,"dumbbell-bench-press":3,"incline-dumbbell-press":4,"decline-dumbbell-press":5,"smith-machine-bench-press":6,
  "incline-smith-machine-press":7,"decline-smith-machine-press":8,"machine-chest-press":9,"incline-machine-chest-press":10,"decline-machine-chest-press":9,"paused-bench-press":11,"spoto-press":11,
  "barbell-floor-press":12,"dumbbell-floor-press":13,"pin-press":11,"larsen-press":0,"wide-grip-bench-press":0,"reverse-grip-bench-press":0,"neutral-grip-dumbbell-press":3,
  "single-arm-dumbbell-bench-press":14,"guillotine-press":0,"squeeze-press":3,"hex-press":3,"kettlebell-floor-press":15,"cable-chest-press":16,"standing-cable-press":16,
  "band-chest-press":17,"landmine-squeeze-press":18,"plate-press":19,"dumbbell-fly":20,"incline-dumbbell-fly":21,"decline-dumbbell-fly":22,"cable-fly":23,
  "high-to-low-cable-fly":24,"low-to-high-cable-fly":25,"single-arm-cable-fly":23,"cable-crossover":23,"pec-deck":26,"machine-standing-chest-fly":27,"band-fly":28,
  "svend-press":29,"plate-squeeze-press":19,"dumbbell-pullover":30,"push-up":31,"wide-push-up":31,"incline-push-up":32,"decline-push-up":33,
  "archer-push-up":31,"clap-push-up":31,"weighted-push-up":34,"deficit-push-up":31,"pseudo-planche-push-up":35,"knee-push-up":36,"ring-push-up":37,
  "spiderman-push-up":31,"one-arm-push-up":31,"resistance-band-push-up":31,"medicine-ball-push-up":35,"chest-dip":38,"weighted-chest-dip":39,"ring-dip":38,
  "assisted-dip-machine":40,"smith-machine-incline-squeeze-press":7,"kneeling-landmine-press":41,"barbell-row":42,"pendlay-row":43,"underhand-barbell-row":42,"seal-row":44,
  "t-bar-row":45,"chest-supported-t-bar-row":46,"chest-supported-tucked-row":47,"one-arm-dumbbell-row":48,"chest-supported-dumbbell-row":49,"kroc-row":48,"meadows-row":45,
  "seated-cable-row":50,"wide-grip-cable-row":51,"single-arm-cable-row":52,"machine-row":47,"machine-high-row":47,"machine-low-row":47,"smith-machine-row":53,
  "inverted-row":54,"ring-row":54,"kettlebell-row":55,"renegade-row":56,"band-row":57,"helms-row":49,"gorilla-row":55,
  "bent-over-dumbbell-row":58,"landmine-row":59,"rack-row":42,"pull-up":60,"chin-up":61,"neutral-grip-pull-up":61,"wide-grip-pull-up":60,
  "weighted-pull-up":62,"weighted-chin-up":63,"assisted-pull-up-machine":64,"negative-pull-up":60,"commando-pull-up":61,"l-sit-pull-up":65,"archer-pull-up":60,
  "muscle-up":60,"lat-pulldown":66,"wide-grip-lat-pulldown":66,"close-grip-lat-pulldown":67,"reverse-grip-lat-pulldown":68,"neutral-grip-lat-pulldown":67,"single-arm-lat-pulldown":69,
  "machine-pulldown":66,"plate-loaded-lat-pulldown":66,"band-lat-pulldown":70,"kneeling-single-arm-pulldown":69,"towel-pull-up":61,"straight-arm-pulldown":71,"cable-pullover":71,
  "machine-pullover":72,"lat-prayer":71,"deadlift":73,"sumo-deadlift":74,"trap-bar-deadlift":75,"deficit-deadlift":73,"rack-pull":73,
  "block-pull":73,"snatch-grip-deadlift":73,"paused-deadlift":73,"dumbbell-deadlift":76,"kettlebell-deadlift":77,"back-extension":78,"weighted-back-extension":79,
  "reverse-hyperextension":80,"superman":81,"bird-dog":82,"jefferson-curl":83,"hyperextension-machine":78,"barbell-shrug":84,"dumbbell-shrug":85,
  "trap-bar-shrug":86,"smith-machine-shrug":87,"cable-shrug":88,"behind-the-back-shrug":84,"kettlebell-shrug":89,"snatch-grip-high-pull":90,"farmer-s-carry":91,
  "scapular-pull-up":92,"dead-hang":92,"rope-climb":92,"kettlebell-swing":93,"band-pull-apart":94,"overhead-press":95,"seated-barbell-press":96,
  "push-press":95,"behind-the-neck-press":96,"seated-dumbbell-shoulder-press":97,"standing-dumbbell-press":98,"arnold-press":99,"single-arm-dumbbell-press":100,"smith-machine-shoulder-press":101,
  "machine-shoulder-press":102,"landmine-press":103,"z-press":104,"kettlebell-press":105,"bottoms-up-kettlebell-press":105,"pike-push-up":106,"handstand-push-up":107,
  "band-overhead-press":108,"viking-press":109,"bradford-press":95,"cuban-press":98,"dumbbell-lateral-raise":110,"cable-lateral-raise":111,"cable-scapular-plane-lateral-raise":111,
  "single-arm-cable-lateral-raise":111,"machine-lateral-raise":112,"lean-away-lateral-raise":110,"seated-lateral-raise":113,"band-lateral-raise":114,"cable-y-raise":115,"lu-raise":116,
  "partial-lateral-raise":110,"kettlebell-lateral-raise":117,"dumbbell-front-raise":118,"barbell-front-raise":119,"cable-front-raise":120,"plate-front-raise":121,"band-front-raise":122,
  "incline-front-raise":123,"face-pull":124,"reverse-pec-deck":125,"bent-over-reverse-fly":126,"cable-reverse-fly":127,"chest-supported-reverse-fly":126,"rear-delt-row":126,
  "prone-y-t-w":128,"single-arm-cable-rear-delt-fly":129,"band-face-pull":130,"barbell-upright-row":131,"cable-upright-row":132,"dumbbell-upright-row":133,"ez-bar-upright-row":134,
  "overhead-carry":135,"wall-walk":107,"scaption-raise":136,"bus-driver":121,"around-the-world":110,"kettlebell-halo":137,"landmine-lateral-raise":138,
  "hindu-push-up":139,"plate-overhead-press":140,"seated-machine-rear-delt-row":125,"barbell-curl":141,"ez-bar-curl":142,"dumbbell-curl":143,"alternating-dumbbell-curl":143,
  "hammer-curl":144,"cross-body-hammer-curl":144,"incline-dumbbell-curl":145,"ez-bar-preacher-curl":146,"dumbbell-preacher-curl":147,"machine-preacher-curl":148,"plate-loaded-preacher-curl":148,
  "spider-curl":149,"concentration-curl":150,"cable-curl":151,"rope-hammer-curl":152,"bayesian-cable-curl":153,"high-cable-curl":154,"drag-curl":141,
  "zottman-curl":143,"waiter-curl":143,"21s":142,"band-curl":155,"kettlebell-curl":156,"machine-bicep-curl":148,"lying-cable-curl":157,
  "strict-curl":141,"reverse-curl":158,"close-grip-bench-press":159,"jm-press":160,"smith-machine-jm-press":161,"ez-bar-skull-crusher":162,"dumbbell-skull-crusher":163,
  "overhead-dumbbell-extension":164,"single-arm-overhead-extension":165,"cable-overhead-extension":166,"rope-pushdown":167,"straight-bar-pushdown":168,"v-bar-pushdown":168,"reverse-grip-pushdown":168,
  "single-arm-cable-pushdown":169,"single-arm-underhand-cable-pushdown":169,"dumbbell-kickback":170,"cable-kickback":171,"tate-press":163,"bench-dip":172,"diamond-push-up":173,
  "triceps-dip":174,"weighted-triceps-dip":175,"machine-triceps-extension":176,"close-grip-push-up":173,"band-pushdown":177,"katana-extension":166,"smith-close-grip-press":178,
  "wrist-curl":179,"reverse-wrist-curl":179,"behind-the-back-wrist-curl":180,"dumbbell-wrist-curl":181,"plate-pinch":182,"wrist-roller":183,"farmer-s-walk":184,
  "gripper-squeeze":185,"back-squat":186,"high-bar-squat":186,"low-bar-squat":187,"front-squat":188,"box-squat":189,"pause-squat":186,
  "safety-bar-squat":186,"zercher-squat":190,"goblet-squat":191,"smith-machine-squat":192,"hack-squat":193,"pendulum-squat":193,"belt-squat":194,
  "leg-press":195,"single-leg-leg-press":195,"bulgarian-split-squat":196,"barbell-split-squat":197,"walking-lunge":198,"reverse-lunge":199,"forward-lunge":198,
  "lateral-lunge":200,"step-up":201,"pistol-squat":202,"sissy-squat":203,"bodyweight-squat":204,"jump-squat":205,"cossack-squat":206,
  "leg-extension":207,"single-leg-extension":207,"heels-elevated-goblet-squat":191,"landmine-squat":208,"kettlebell-goblet-squat":209,"wall-sit":210,"romanian-deadlift":83,
  "dumbbell-romanian-deadlift":211,"single-leg-romanian-deadlift":212,"stiff-leg-deadlift":83,"good-morning":213,"lying-leg-curl":214,"seated-leg-curl":215,"standing-leg-curl":216,
  "nordic-curl":217,"glute-ham-raise":217,"slider-leg-curl":218,"stability-ball-leg-curl":219,"cable-pull-through":220,"barbell-hip-thrust":221,"smith-machine-hip-thrust":222,
  "machine-hip-thrust":221,"single-leg-hip-thrust":223,"glute-bridge":224,"dumbbell-hip-thrust":225,"b-stance-hip-thrust":221,"cable-glute-kickback":226,"hip-abduction-machine":227,
  "hip-adduction-machine":228,"banded-lateral-walk":229,"frog-pump":230,"dumbbell-sumo-squat":231,"copenhagen-plank":232,"standing-calf-raise":233,"seated-calf-raise":234,
  "smith-machine-calf-raise":235,"leg-press-calf-raise":236,"single-leg-calf-raise":237,"donkey-calf-raise":238,"bodyweight-calf-raise":239,"tibialis-raise":240,"jump-rope":241,
  "plank":242,"side-plank":242,"hanging-leg-raise":243,"hanging-knee-raise":244,"toes-to-bar":245,"captain-s-chair-leg-raise":246,"cable-crunch":247,
  "lat-pulldown-dema-crunch":248,"cable-rotation":249,"smith-machine-lateral-flexion":250,"crunch":251,"sit-up":252,"weighted-sit-up":253,"decline-sit-up":254,
  "bicycle-crunch":255,"russian-twist":256,"ab-wheel-rollout":257,"barbell-rollout":258,"dead-bug":259,"hollow-hold":260,"v-up":261,
  "pallof-press":249,"cable-woodchop":262,"landmine-rotation":263,"dragon-flag":264,"l-sit":265,"mountain-climber":266,"reverse-crunch":267,
  "flutter-kicks":268,"machine-crunch":269,"lying-leg-raise":264,"suitcase-carry":270,"stir-the-pot":242,"hanging-windshield-wiper":245,"plank-shoulder-tap":271,
  // same movement, closest picture
  "plate-loaded-chest-press":9,"plate-loaded-incline-press":10,"plate-loaded-decline-press":9,"single-arm-machine-chest-press":9,"incline-cable-press":16,"incline-hex-press":4,"feet-up-bench-press":0,"paused-incline-bench-press":1,"board-press":0,"incline-cable-fly":23,"seated-cable-fly":23,"weighted-ring-dip":39,"plate-loaded-row":47,"plate-loaded-high-row":47,"plate-loaded-low-row":47,"single-arm-machine-row":47,"yates-row":42,"dumbbell-seal-row":49,"incline-dumbbell-row":49,"close-grip-cable-row":50,"weighted-inverted-row":54,"weighted-neutral-grip-pull-up":63,"assisted-chin-up-machine":64,"rope-straight-arm-pulldown":71,"barbell-pullover":30,"smith-machine-deadlift":73,"machine-shrug":87,"plate-loaded-shoulder-press":102,"cable-shoulder-press":120,"dumbbell-push-press":98,"single-arm-landmine-press":103,"behind-the-back-cable-lateral-raise":111,"dumbbell-y-raise":136,"lying-lateral-raise":110,"cable-rear-delt-row":124,"cable-external-rotation":129,"seated-dumbbell-curl":143,"barbell-preacher-curl":146,"cable-preacher-curl":146,"preacher-hammer-curl":147,"incline-hammer-curl":145,"single-arm-cable-curl":151,"wide-grip-barbell-curl":141,"close-grip-barbell-curl":141,"cheat-curl":141,"reverse-dumbbell-curl":143,"reverse-cable-curl":151,"close-grip-dumbbell-press":3,"barbell-skull-crusher":162,"incline-skull-crusher":162,"cable-skull-crusher":162,"ez-bar-overhead-extension":164,"rope-overhead-extension":166,"cross-body-cable-extension":169,"seated-dip-machine":176,"weighted-bench-dip":172,"cable-wrist-curl":179,"dumbbell-reverse-wrist-curl":181,"reverse-hack-squat":193,"v-squat-machine":193,"smith-machine-front-squat":192,"dumbbell-squat":191,"dumbbell-front-squat":191,"barbell-lunge":197,"barbell-walking-lunge":197,"barbell-reverse-lunge":197,"barbell-step-up":201,"smith-machine-split-squat":197,"smith-machine-bulgarian-split-squat":196,"smith-machine-reverse-lunge":199,"curtsy-lunge":199,"bodyweight-lunge":198,"bodyweight-bulgarian-split-squat":196,"horizontal-leg-press":195,"vertical-leg-press":195,"smith-machine-romanian-deadlift":83,"kettlebell-romanian-deadlift":211,"single-leg-lying-leg-curl":214,"single-leg-seated-leg-curl":215,"barbell-glute-bridge":221,"single-leg-glute-bridge":224,"machine-glute-kickback":226,"cable-hip-abduction":226,"cable-hip-adduction":226,"barbell-calf-raise":235,"dumbbell-calf-raise":237,"dumbbell-side-bend":270,"cable-side-bend":270,"weighted-crunch":251,"weighted-russian-twist":256,"weighted-decline-sit-up":254,"weighted-hanging-leg-raise":243,"standing-cable-crunch":247,"torso-rotation-machine":249,"oblique-crunch":251,"heel-touch":251
};
const COLS=16,ROWS=Math.ceil(272/COLS),no=e=>FIG[e.id]??FIG['barbell-curl'];
// small: one tile of the shared sheet, so long lists load two files in total
window.figSmall=(e,s)=>{const i=no(e),x=-(i%COLS)*s,y=-Math.floor(i/COLS)*s;return `<span class="illu fig" role="img" aria-label="${e.n}" style="width:${s}px;height:${s}px;--p:${x}px ${y}px;--z:${COLS*s}px ${ROWS*s}px"></span>`};
// big: its own picture; the small one sits underneath until it has loaded (and when offline)
window.figBig=e=>{const i=String(no(e)).padStart(3,'0'),S=250;return `<div class="illu big">${figSmall(e,S)}<span class="figb" role="img" aria-label="${e.n}" style="width:${S}px;height:${S}px;--b:url(assets/figures/${i}.webp);--m:url(assets/figures/${i}-m.webp)"></span></div>`};
})();
