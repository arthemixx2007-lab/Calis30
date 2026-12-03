'use strict';
// Original, deliberately schematic motion studies. Coordinates are hand authored per catalog ID.
// Joint order: head, shoulders, pelvis, near elbow/hand, far elbow/hand, near knee/foot, far knee/foot.
(() => {
  const pose = (...coords) => {
    if (coords.length !== 22 || !coords.every(Number.isFinite)) throw new Error('Invalid Calis30 pose');
    return coords;
  };
  const move = (p, dx = 0, dy = 0) => p.map((v, i) => v + (i % 2 ? dy : dx));
  const mirror = (p, axis = 130) => p.map((v, i) => i % 2 ? v : axis * 2 - v);
  const F = pose(130,22, 130,42, 130,77, 114,60, 112,79, 146,60, 148,79, 123,102, 122,127, 137,102, 139,127);
  const S = pose(128,22, 125,42, 123,77, 123,61, 128,81, 119,61, 121,80, 126,102, 131,127, 118,102, 118,127);
  const reach = pose(131,25, 128,45, 125,78, 151,51, 166,49, 144,62, 152,70, 130,101, 134,127, 119,101, 117,127);
  const squatLow = pose(137,55, 129,70, 109,100, 147,82, 168,78, 142,86, 160,85, 142,104, 132,127, 135,109, 117,127);
  const highA = pose(129,22, 128,42, 126,77, 114,60, 131,55, 147,61, 148,79, 147,79, 151,103, 125,102, 127,127);
  const marchA = pose(131,24, 130,43, 130,77, 115,60, 116,79, 146,53, 145,42, 119,81, 116,104, 136,102, 137,127);
  const jackWide = pose(130,20, 130,39, 130,75, 112,21, 116,8, 148,21, 144,8, 108,100, 92,127, 152,100, 168,127);
  const jackStep = pose(129,22, 128,42, 128,77, 110,25, 114,10, 148,25, 145,10, 107,105, 96,127, 134,103, 135,127);
  const punchReady = pose(130,24, 131,44, 129,77, 113,61, 123,40, 147,60, 138,41, 119,104, 111,127, 140,104, 151,127);
  const punch = pose(136,25, 137,44, 130,77, 119,59, 128,42, 159,47, 185,44, 119,104, 113,127, 143,102, 151,127);
  const glide = pose(102,38, 106,56, 112,84, 88,63, 76,79, 128,68, 143,83, 96,104, 88,127, 122,107, 102,120);
  const plungeStand = pose(139,41, 130,55, 111,86, 150,75, 160,125, 144,75, 148,125, 143,98, 131,127, 132,105, 117,127);
  const plankHigh = pose(166,70, 151,83, 106,100, 156,105, 158,127, 144,106, 146,127, 82,112, 53,128, 79,116, 57,128);
  const plankLow = pose(174,93, 156,104, 110,113, 134,99, 158,127, 136,111, 146,127, 85,119, 55,128, 83,122, 59,128);
  const drive = pose(169,70, 152,83, 111,99, 157,105, 159,127, 146,105, 147,127, 132,112, 107,125, 82,114, 56,128);
  const driveFar = pose(167,71, 150,84, 108,100, 156,105, 158,127, 146,106, 147,127, 82,112, 54,128, 133,103, 113,123);
  const tuckCross = pose(166,69, 151,83, 107,98, 157,105, 159,127, 145,105, 146,127, 150,100, 117,118, 81,115, 57,128);
  const tuckCrossFar = pose(169,73, 152,84, 110,100, 157,105, 159,127, 146,106, 147,127, 81,114, 55,128, 152,110, 117,127);
  const raised = pose(130,18, 130,39, 130,76, 112,24, 116,9, 149,24, 145,9, 122,102, 122,126, 138,102, 138,126);

  const wallA = pose(152,33, 138,51, 119,78, 161,56, 190,51, 159,62, 190,59, 112,104, 107,127, 105,106, 100,127);
  const wallB = pose(172,35, 156,55, 128,81, 149,76, 190,51, 152,77, 190,59, 114,104, 107,127, 108,106, 100,127);
  const inclineA = pose(168,42, 151,57, 111,84, 166,69, 187,78, 162,77, 177,78, 83,109, 57,127, 77,111, 53,127);
  const inclineB = pose(175,62, 159,74, 116,95, 164,99, 187,78, 157,94, 177,78, 86,111, 57,127, 80,114, 53,127);
  const kneeHi = pose(169,69, 151,83, 117,107, 155,106, 158,127, 147,108, 147,127, 92,124, 73,115, 86,125, 66,117);
  const kneeLo = pose(171,95, 153,103, 117,116, 135,105, 158,127, 133,114, 147,127, 92,124, 73,115, 86,125, 66,117);
  const diamondHi = pose(131,19, 130,42, 130,73, 110,64, 128,87, 150,64, 132,87, 126,101, 120,126, 135,101, 141,126);
  const diamondLo = pose(131,41, 130,59, 130,81, 113,74, 128,87, 147,74, 132,87, 126,106, 120,126, 135,106, 141,126);
  const archHi = pose(130,20, 130,42, 130,77, 105,69, 84,98, 156,69, 176,98, 124,103, 118,127, 137,103, 143,127);
  const archLo = pose(100,48, 105,64, 130,82, 98,83, 84,98, 144,82, 176,98, 124,105, 118,127, 138,105, 143,127);
  const dipA = pose(118,34, 124,54, 131,90, 115,68, 100,84, 114,71, 105,84, 160,106, 186,127, 155,108, 181,127);
  const dipB = pose(121,58, 126,76, 129,110, 110,69, 100,84, 111,74, 105,84, 163,112, 186,127, 153,115, 181,127);
  const declineA = pose(167,54, 151,71, 103,77, 154,100, 157,127, 147,102, 146,127, 79,81, 54,86, 76,85, 58,86);
  const declineB = pose(169,89, 152,100, 103,93, 133,104, 157,127, 133,111, 146,127, 78,90, 54,86, 76,91, 58,86);
  const pikeA = pose(156,84, 142,73, 108,47, 154,99, 168,127, 145,101, 155,127, 81,83, 58,127, 71,87, 48,127);
  const pikeB = pose(159,117, 147,101, 109,55, 158,103, 168,127, 150,105, 155,127, 82,91, 58,127, 72,94, 48,127);

  const chairLow = pose(132,53, 125,69, 107,97, 147,74, 167,72, 141,82, 157,79, 141,98, 140,127, 134,103, 132,127);
  const stepA = pose(124,32, 123,50, 121,85, 138,68, 148,82, 112,72, 105,89, 152,82, 161,95, 122,107, 125,127);
  const stepB = pose(157,9, 154,26, 154,58, 168,44, 172,63, 144,46, 141,63, 159,77, 161,95, 145,74, 140,93);
  const wallSitStand = move(S,-37,0);
  const wallSitHold = pose(79,42, 80,60, 81,96, 101,75, 122,91, 90,79, 108,95, 118,96, 125,127, 113,100, 117,127);
  const lungeBack = pose(127,48, 124,65, 121,95, 139,75, 152,86, 112,78, 103,89, 153,99, 148,127, 92,119, 66,128);
  const lungeStep = pose(128,29, 125,48, 122,80, 140,64, 149,82, 112,67, 106,86, 138,102, 147,127, 96,105, 68,128);
  const sumoUp = pose(130,23, 130,42, 130,77, 115,61, 130,55, 145,61, 130,55, 112,101, 97,127, 148,101, 163,127);
  const sumoDown = pose(130,44, 130,62, 130,94, 114,72, 130,61, 146,72, 130,61, 98,101, 97,127, 162,101, 163,127);
  const bgUp = pose(137,24, 136,43, 132,78, 152,60, 162,76, 124,61, 115,78, 143,103, 145,127, 104,97, 82,97);
  const bgDown = pose(148,49, 143,65, 132,98, 160,83, 170,99, 130,82, 119,98, 153,100, 145,127, 107,117, 82,97);
  const cossStart = pose(130,23, 130,42, 130,77, 112,54, 126,51, 148,54, 135,51, 107,103, 86,127, 152,103, 174,127);
  const cossDown = pose(105,43, 103,61, 103,94, 87,76, 101,65, 120,77, 114,65, 87,99, 86,127, 139,110, 174,127);
  const pistolUp = pose(132,22, 130,41, 125,76, 147,55, 170,49, 141,61, 162,54, 129,101, 128,127, 151,94, 174,107);
  const pistolDown = pose(133,53, 125,67, 108,95, 148,71, 172,68, 143,81, 165,75, 145,97, 128,127, 144,108, 177,108);

  const sup = pose(72,116, 89,121, 129,123, 101,109, 81,108, 101,115, 86,111, 151,94, 175,127, 152,99, 182,127);
  const crunchTop = pose(81,91, 97,107, 129,123, 111,96, 87,89, 112,103, 94,94, 151,94, 175,127, 152,99, 182,127);
  const tapMiddle = pose(129,45, 130,56, 130,86, 108,77, 109,99, 152,77, 151,99, 115,111, 112,130, 145,111, 148,130);
  const tapSide = pose(118,45, 121,58, 130,86, 103,78, 111,122, 144,80, 148,103, 115,111, 112,130, 145,111, 148,130);
  const marchSup = pose(72,116, 89,121, 129,123, 109,125, 129,126, 101,127, 120,128, 143,91, 168,110, 153,99, 181,127);
  const marchSupFar = pose(72,116, 89,121, 129,123, 109,125, 129,126, 101,127, 120,128, 151,94, 175,127, 141,85, 160,106);
  const tableTop = pose(72,116, 89,121, 129,123, 93,97, 95,72, 100,98, 104,75, 137,88, 166,90, 131,85, 158,85);
  const bugA = pose(72,116, 89,121, 129,123, 68,105, 46,91, 101,98, 105,74, 137,88, 166,90, 160,119, 193,123);
  const bugB = pose(72,116, 89,121, 129,123, 93,97, 95,73, 67,102, 43,98, 161,113, 196,120, 131,85, 158,85);
  const bikeA = pose(78,94, 96,109, 128,123, 116,104, 83,93, 92,113, 77,97, 131,84, 158,99, 160,119, 193,122);
  const bikeB = pose(75,98, 94,108, 128,123, 97,118, 78,95, 113,98, 80,91, 160,111, 195,118, 125,85, 153,98);
  const reverseTop = pose(73,116, 90,121, 124,109, 111,126, 136,127, 106,126, 127,128, 108,80, 137,88, 111,85, 141,94);
  const longSup = pose(72,116, 89,121, 129,123, 111,126, 138,128, 108,126, 131,127, 160,122, 194,125, 154,126, 189,128);
  const legsUp = pose(72,116, 89,121, 129,123, 111,126, 138,128, 108,126, 131,127, 134,88, 138,54, 127,88, 129,55);
  const vTop = pose(99,59, 109,76, 130,121, 140,67, 168,53, 133,73, 163,59, 151,87, 173,55, 145,91, 166,60);
  const hollow = pose(70,104, 91,113, 131,124, 69,104, 42,95, 62,113, 38,104, 158,113, 189,102, 151,118, 185,108);
  const hollowA = pose(66,87, 88,100, 127,122, 62,92, 40,75, 60,97, 36,82, 160,123, 194,119, 156,126, 190,123);
  const hollowB = pose(69,121, 88,127, 131,120, 55,123, 30,114, 53,128, 31,123, 159,99, 183,77, 153,105, 179,84);

  const bridgeA = pose(74,115, 91,121, 129,123, 108,125, 135,127, 106,128, 122,128, 147,91, 169,127, 152,96, 178,127);
  const bridgeB = pose(74,115, 91,119, 128,96, 108,125, 136,127, 105,126, 122,128, 149,82, 169,127, 154,87, 178,127);
  const four = pose(158,62, 145,78, 106,82, 145,103, 146,127, 153,103, 158,127, 104,123, 78,126, 114,124, 91,128);
  const birdA = pose(158,62, 145,78, 106,82, 169,78, 197,77, 153,104, 157,127, 82,86, 57,83, 114,124, 91,128);
  const birdB = pose(158,62, 145,78, 106,82, 145,103, 146,127, 171,83, 201,83, 104,123, 78,126, 77,92, 51,88);
  const kickA = pose(157,62, 145,78, 106,82, 145,103, 146,127, 154,103, 158,127, 77,78, 76,46, 114,124, 91,128);
  const kickB = pose(156,62, 145,78, 106,82, 145,103, 146,127, 154,103, 158,127, 104,123, 78,126, 76,84, 76,54);
  const hingeStand = pose(128,22, 125,42, 123,77, 143,44, 132,24, 110,47, 121,24, 126,102, 131,127, 118,102, 118,127);
  const hinge = pose(172,58, 155,64, 108,77, 155,83, 174,60, 149,79, 169,56, 124,101, 131,127, 119,102, 118,127);
  const frogA = pose(130,34, 130,52, 130,84, 103,69, 96,87, 154,70, 164,87, 104,110, 126,126, 156,110, 134,126);
  const frogB = pose(130,33, 130,50, 130,71, 103,69, 96,87, 154,70, 164,87, 104,107, 126,126, 156,107, 134,126);
  const oneBridgeA = pose(74,115, 91,121, 129,123, 108,125, 135,127, 106,128, 122,128, 149,92, 170,127, 151,101, 178,75);
  const oneBridgeB = pose(74,115, 91,119, 128,96, 108,125, 136,127, 105,126, 122,128, 149,82, 170,127, 153,84, 185,72);
  const thrustA = pose(102,76, 120,83, 147,111, 136,91, 145,103, 133,94, 139,105, 177,96, 195,127, 169,103, 187,127);
  const thrustB = pose(101,72, 120,81, 151,82, 136,88, 149,82, 133,93, 144,89, 178,86, 195,127, 169,90, 187,127);
  const nordicA = pose(116,37, 116,55, 116,89, 134,73, 145,88, 125,76, 136,91, 116,124, 77,124, 109,125, 72,126);
  const nordicB = pose(180,82, 161,91, 138,107, 183,105, 191,127, 172,109, 179,127, 116,124, 77,124, 109,125, 72,126);

  const prone = pose(152,114, 134,121, 96,123, 148,120, 165,124, 146,124, 162,126, 66,126, 41,127, 61,128, 35,129);
  const win = pose(130,42, 130,61, 130,96, 104,82, 107,53, 156,82, 153,53, 122,112, 119,129, 138,112, 141,129);
  const wout = pose(130,37, 130,56, 130,96, 101,72, 110,43, 159,72, 151,43, 122,112, 119,129, 138,112, 141,129);
  const yin = pose(130,41, 130,60, 130,96, 112,47, 98,31, 148,47, 162,31, 122,112, 119,129, 138,112, 141,129);
  const yout = pose(130,36, 130,56, 130,96, 111,39, 96,19, 149,39, 164,19, 122,112, 119,129, 138,112, 141,129);
  const angelA = pose(130,26, 130,45, 130,77, 106,63, 107,44, 154,63, 153,44, 122,103, 121,127, 138,103, 139,127);
  const angelB = pose(130,26, 130,45, 130,77, 106,26, 120,9, 154,26, 140,9, 122,103, 121,127, 138,103, 139,127);
  const superTop = pose(158,94, 143,105, 101,122, 169,97, 196,91, 164,104, 193,101, 72,115, 44,108, 66,120, 36,117);
  const swimA = pose(157,98, 141,108, 100,122, 168,102, 194,92, 122,118, 108,117, 69,116, 41,110, 64,121, 38,121);
  const swimB = pose(157,98, 141,108, 100,122, 121,120, 109,120, 169,106, 195,100, 68,121, 40,119, 64,116, 37,110);
  const rowLow = pose(168,116, 151,118, 109,122, 151,89, 152,60, 145,89, 143,60, 82,102, 68,127, 76,106, 63,127);
  const rowHigh = pose(166,90, 150,91, 110,105, 170,75, 152,60, 166,83, 143,60, 81,99, 68,127, 76,104, 63,127);
  const rowLongLow = pose(167,116, 150,119, 111,122, 151,89, 152,60, 145,89, 143,60, 83,125, 50,128, 80,127, 46,128);
  const rowLongHi = pose(169,90, 151,92, 110,106, 171,76, 152,60, 166,83, 143,60, 81,115, 50,128, 76,119, 46,128);

  const forearm = pose(169,86, 151,97, 109,107, 148,126, 173,126, 138,127, 164,127, 81,116, 53,128, 77,118, 58,128);
  const foreKnees = pose(171,83, 153,95, 113,112, 148,126, 173,126, 138,127, 164,127, 88,126, 61,120, 82,127, 54,121);
  const floorKnees = pose(168,90, 151,101, 108,121, 148,126, 173,126, 138,127, 164,127, 87,126, 61,121, 83,127, 55,123);
  const sideRest = pose(158,92, 146,104, 107,123, 143,126, 171,126, 124,108, 105,117, 83,123, 52,126, 80,126, 49,128);
  const sideHold = pose(159,80, 147,92, 105,106, 143,126, 172,126, 125,99, 106,106, 78,116, 49,128, 74,119, 47,128);
  const sideKRest = pose(158,92, 146,104, 107,123, 143,126, 171,126, 124,108, 105,117, 83,125, 69,110, 80,127, 65,114);
  const sideKHold = pose(159,80, 147,92, 106,107, 143,126, 172,126, 125,99, 106,107, 81,125, 66,112, 76,127, 63,116);
  const sideReach = pose(159,80, 147,92, 105,106, 143,126, 172,126, 124,99, 107,106, 74,119, 47,128, 78,95, 52,85);
  const holdInclineRest = pose(151,58, 135,71, 101,104, 160,78, 186,78, 154,79, 176,78, 80,120, 52,128, 76,122, 50,128);
  const braced = pose(165,83, 147,95, 108,105, 144,126, 166,126, 135,127, 158,127, 80,115, 55,128, 77,119, 58,128);
  const plankArm = pose(169,86, 151,97, 109,107, 173,94, 198,91, 138,127, 164,127, 81,116, 53,128, 77,118, 58,128);
  const plankLeg = pose(169,86, 151,97, 109,107, 148,126, 173,126, 138,127, 164,127, 81,116, 53,128, 76,108, 51,102);

  const variants = Object.create(null);
  const put = (id, seconds, view, prop, frames, hold = false) => {
    variants[id] = {seconds, view, prop, frames, hold};
  };
  const cycle = (a,b) => [a,b,a];
  const both = (a,b,c) => [a,b,a,c,a];
  const pause = (a,b,counts=2) => [a,b,...Array(counts).fill(b),a];
  // Condicionamento.
  put('march',2.1,'front','',both(F,marchA,mirror(marchA)));
  put('stepjack',2.5,'front','',both(F,jackStep,mirror(jackStep)));
  put('shadowbox',2.4,'front','',both(punchReady,punch,mirror(punch)));
  put('jack',1.7,'front','', [F,move(jackWide,0,-3),jackWide,move(F,0,-6),F]);
  put('highknees',1.4,'side','', [move(S,0,-4),highA,move(S,0,-4),mirror(highA,127),move(S,0,-4)]);
  put('climber',1.65,'side','',both(plankHigh,drive,driveFar));
  put('skater',2.05,'front','', [glide,move(F,0,-12),mirror(glide),move(F,0,-12),glide]);
  put('burpee',3.65,'side','', [S,plungeStand,plankHigh,plankHigh,plungeStand,S,move(raised,0,-5),S]);
  put('squatjump',2.15,'side','', [S,squatLow,move(raised,0,-5),S,squatLow,S]);
  put('climberx',1.7,'side','',both(plankHigh,tuckCross,tuckCrossFar));
  put('burpeenj',3.65,'side','', [S,plungeStand,drive,plankHigh,drive,plungeStand,S]);
  // Empurrar.
  put('wallpush',2.5,'side','wallRight',cycle(wallA,wallB));
  put('inclinepush',2.65,'side','highRight',cycle(inclineA,inclineB));
  put('kneepush',2.5,'side','',cycle(kneeHi,kneeLo));
  put('pushup',2.35,'side','',cycle(plankHigh,plankLow));
  put('diamond',2.6,'front','',cycle(diamondHi,diamondLo));
  put('benchdip',2.65,'side','dipSeat',cycle(dipA,dipB));
  put('declinepush',2.55,'side','leftStep',cycle(declineA,declineB));
  put('pike',2.7,'side','',cycle(pikeA,pikeB));
  put('archer',3.45,'front','',both(archHi,archLo,mirror(archLo)));
  // Pernas.
  put('chairsquat',2.9,'side','chair',pause(S,chairLow,1));
  put('stepup',3.2,'side','step', [S,stepA,stepB,stepB,stepA,S]);
  put('wallsit',4.6,'side','wallLeft',pause(wallSitStand,wallSitHold,3),true);
  put('squat',2.65,'side','',cycle(reach,squatLow));
  put('revlunge',3,'side','', [S,lungeStep,lungeBack,lungeStep,S]);
  put('sumo',2.65,'front','',cycle(sumoUp,sumoDown));
  put('bulgarian',3.15,'side','bulgarianSeat',pause(bgUp,bgDown,1));
  put('cossack',3.7,'front','',both(cossStart,cossDown,mirror(cossDown)));
  put('pistolbox',3.4,'side','chair',pause(pistolUp,pistolDown,1));
  // Abdômen.
  put('crunch',2.55,'side','',cycle(sup,crunchTop));
  put('heeltap',2.65,'front','mat',both(tapMiddle,tapSide,mirror(tapSide)));
  put('marchbridge',2.75,'side','',both(bridgeA,marchSup,marchSupFar));
  put('deadbug',3.7,'side','',both(tableTop,bugA,bugB));
  put('bicycle',2.85,'side','', [tableTop,bikeA,tableTop,bikeB,tableTop]);
  put('reversecrunch',2.65,'side','',cycle(tableTop,reverseTop));
  put('legraise',3.5,'side','', [longSup,legsUp,legsUp,longSup,longSup]);
  put('vup',2.75,'side','',cycle(longSup,vTop));
  put('hollowrock',2.55,'side','', [hollow,hollowA,hollow,hollowB,hollow]);
  // Glúteos e posterior.
  put('bridge',2.55,'side','',cycle(bridgeA,bridgeB));
  put('birddog',3.8,'side','',both(four,birdA,birdB));
  put('donkey',3.2,'side','',both(four,kickA,kickB));
  put('pausebridge',4.2,'side','',pause(bridgeA,bridgeB,2));
  put('goodmorning',2.75,'side','',cycle(hingeStand,hinge));
  put('frogpump',2.35,'front','mat',cycle(frogA,frogB));
  put('singlebridge',3.1,'side','',pause(oneBridgeA,oneBridgeB,1));
  put('hipthrust',2.85,'side','thrustSeat',cycle(thrustA,thrustB));
  put('nordic',3.45,'side','feetHold', [nordicA,nordicA,nordicB,nordicB,nordicA]);
  // Costas e postura.
  put('wraise',2.45,'front','mat',cycle(win,wout));
  put('wallangel',2.75,'front','wallBack',cycle(angelA,angelB));
  put('yraise',2.65,'front','mat',cycle(yin,yout));
  put('pausew',4.15,'front','mat',pause(win,wout,2));
  put('superman',3.05,'side','',pause(prone,superTop,1));
  put('tablerow',2.8,'side','table',cycle(rowLow,rowHigh));
  put('isow',5.1,'front','mat',pause(win,wout,3));
  put('swimmer',2.7,'side','', [swimA,swimB,swimA]);
  put('tablerowstraight',2.95,'side','table',cycle(rowLongLow,rowLongHi));
  // Isometria. A preparação se mexe; a postura fica estável durante a fase de manutenção.
  put('kneeplank',4.8,'side','',pause(floorKnees,foreKnees,3),true);
  put('sideplankknee',4.8,'side','',pause(sideKRest,sideKHold,3),true);
  put('inclineplank',4.8,'side','highRight',pause(holdInclineRest,inclineA,3),true);
  put('plank',4.8,'side','',pause(floorKnees,forearm,3),true);
  put('sideplank',4.8,'side','',pause(sideRest,sideHold,3),true);
  put('hollowhold',4.8,'side','',pause(longSup,hollow,3),true);
  put('plankalt',3.7,'side','', [forearm,plankArm,plankArm,forearm,plankLeg,plankLeg,forearm]);
  put('rkcplank',4.8,'side','',pause(forearm,braced,3),true);
  put('sideplankreach',4.9,'side','',pause(sideHold,sideReach,3),true);

  const support = {
    chair:'<path d="M66 69v28h65m-52 1v29m44-29v29" />',
    step:'<path d="M149 127V95h44v32" />',
    wallLeft:'<path d="M69 24v104M60 37l9-8m-9 33 9-8m-9 33 9-8m-9 33 9-8" />',
    wallRight:'<path d="M192 24v104m0-99 9 8m-9 17 9 8m-9 17 9 8m-9 17 9 8" />',
    highRight:'<path d="M172 127V78h51v49m-51-40h51" />',
    leftStep:'<path d="M24 127V86h44v41" />',
    dipSeat:'<path d="M58 126V84h47v42m-47-34h47" />',
    bulgarianSeat:'<path d="M43 127V97h49v30" />',
    thrustSeat:'<path d="M54 127V83h68v44m-68-35h68" />',
    feetHold:'<path d="M44 128V93h42v35m-42-27h42" />',
    table:'<path d="M75 128V60h92v68m-104-68h118" />',
    mat:'<rect x="91" y="29" width="78" height="103" rx="14" opacity=".45"/>',
    wallBack:'<path d="M90 18h80v109H90zM92 39h76M92 70h76M92 101h76" opacity=".42"/>'
  };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  function points(p, view) {
    const out = Array.from({length:11}, (_, i) => [p[i*2], p[i*2+1]]);
    const h = out[0], s = out[1], hip = out[2];
    function ends(center, v) {
      return [[center[0]-v[0], center[1]-v[1]],[center[0]+v[0],center[1]+v[1]]];
    }
    const [sa,sb] = ends(s, view === 'front' ? [9,0] : [-2,4]);
    const [ha,hb] = ends(hip, view === 'front' ? [5,0] : [-2,3]);
    return {
      head: [h], neck: [[h[0]+(s[0]-h[0])*.53,h[1]+(s[1]-h[1])*.53],s],
      torso:[s,hip], shoulder:[sa,s,sb], hip:[ha,hip,hb],
      arm1:[sa,out[3],out[4]], arm2:[sb,out[5],out[6]], leg1:[ha,out[7],out[8]], leg2:[hb,out[9],out[10]]
    };
  }
  // Exact matches only. Other catalog IDs keep their own schematic.
  const studio3d = new Set(["jack", "pushup", "squat", "squatjump", "inclinepush", "kneepush", "benchdip", "wallsit", "crunch", "reversecrunch", "legraise", "bridge", "pausebridge", "donkey", "singlebridge", "plank"]);
  const studioHolds = new Set(['wallsit', 'plank']);
  function studioDemonstration(exercise) {
    const id = exercise.id;
    const base = './assets/motion/' + id;
    const hold = studioHolds.has(id);
    const reduced = hold ? '' : '<source media="(prefers-reduced-motion: reduce)" srcset="' + base + '-still.webp">';
    return '<figure class="calis-demo calis-demo-3d" data-calis-animation="' + id + '">' +
      '<picture>' + reduced + '<img src="' + base + '.webp" width="360" height="360" ' +
      'loading="lazy" decoding="async" alt="' + esc(exercise.name) + '"></picture>' +
      '<figcaption class="muted">' + (hold ? 'Postura em 3D' : 'Demonstração em 3D') +
      ' · <a href="https://github.com/Dante3750/forge-motion" target="_blank" rel="noreferrer">Forge Motion</a> (CC0)</figcaption></figure>';
  }
  function exerciseAnimation(exercise) {
    if (studio3d.has(exercise?.id)) return studioDemonstration(exercise);
    const v = variants[exercise?.id];
    if (!v) return '';
    const {frames, seconds, prop, view, hold} = v;
    const motion = frames.map(p=>points(p,view));
    const stable = motion[Math.floor(motion.length/2)];
    const animation = (attribute, values) => values.every(x=>x===values[0]) ? '' :
      '<animate attributeName="'+attribute+'" dur="'+seconds+'s" repeatCount="indefinite" values="'+values.join(';')+'" />';
    const poly = (k, group, attrs) => {
      const vs=group.map(p=>p[k].map(d=>d.map(n=>+n.toFixed(1)).join(',')).join(' '));
      return '<polyline '+attrs+' points="'+vs[0]+'">'+animation('points',vs)+'</polyline>';
    };
    const figure = group => {
      const far='stroke="#718294" stroke-width="5.3"', light='stroke="#e3ebf2" stroke-width="6.4"';
      const color='stroke="var(--green,#8aefaa)"';
      const vals=group.map(x=>x.head[0]);
      const head='<circle cx="'+vals[0][0]+'" cy="'+vals[0][1]+'" r="7.4" fill="#d7e3ed" stroke="#101820" stroke-width="1.6">'+
        animation('cx',vals.map(x=>x[0]))+animation('cy',vals.map(x=>x[1]))+'</circle>';
      return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
        poly('arm2',group,far)+poly('leg2',group,far)+poly('torso',group,'stroke="#92a6b8" stroke-width="13"')+
        poly('shoulder',group,'stroke="#ccdae6" stroke-width="5.2"')+poly('hip',group,'stroke="#92a6b8" stroke-width="6"')+
        poly('neck',group,'stroke="#c8d5e2" stroke-width="4.8"')+poly('leg1',group,light)+poly('arm1',group,light)+head+
        (hold?poly('torso',group,color+' stroke-width="2.2" opacity=".84" stroke-dasharray="3 4"'):'')+'</g>';
    };
    const label = (exercise.name || exercise.id) + ' — demonstração esquemática';
    // SVG-local media query uses no JS preference listeners and works offline.
    return '<figure class="calis-demo" style="margin:10px 0 8px" data-calis-animation="'+esc(exercise.id)+'">'+
      '<svg role="img" aria-label="'+esc(label)+'" viewBox="0 0 260 144" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;max-height:245px;background:#141c24;border-radius:10px">'+
      '<title>'+esc(label)+'</title><style>.calis-demo .cd-still{display:none}@media(prefers-reduced-motion:reduce){.calis-demo .cd-motion{display:none}.calis-demo .cd-still{display:inline}}</style>'+
      '<path d="M28 129.5H232" stroke="#425465" stroke-width="1.4"/>'+
      '<g fill="none" stroke="#7593ad" stroke-width="2.2" stroke-linejoin="round">'+(support[prop]||'')+'</g>'+
      '<g class="cd-motion">'+figure(motion)+'</g><g class="cd-still">'+figure([stable])+'</g></svg>'+
      '<figcaption class="muted" style="font-size:.76rem;margin-top:5px">'+(hold?'Demonstração esquemática · mantenha a postura':'Demonstração esquemática · observe o movimento')+'</figcaption></figure>';
  }
  Object.defineProperty(globalThis,'exerciseAnimation',{value:exerciseAnimation,configurable:true});
})();
