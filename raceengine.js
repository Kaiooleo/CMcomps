/*! Motor de corrida: uma-skill-tools / uma-tools (alpha123) e uma-course-skill-ranker (thdabezt),
 * adaptado para este site. GPL-3.0-or-later: veja LICENSE e engine/.
 * Arquivo gerado por tools/build-engine.js a partir de engine/ — não edite à mão. */
(function () {
  "use strict";
  var COURSE_DATA = {"10101":{"corners":[{"length":275,"start":400},{"length":259,"start":675}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":13500,"raceTrackId":10001,"slopes":[],"straights":[{"end":400,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":934}],"surface":1,"turn":1},"10102":{"corners":[{"length":275,"start":150},{"length":275,"start":700},{"length":259,"start":975}],"course":1,"courseSetStatus":[],"distance":1500,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":879000,"laneMax":13500,"raceTrackId":10001,"slopes":[],"straights":[{"end":700,"frontType":2,"start":425},{"end":1500,"frontType":1,"start":1234}],"surface":1,"turn":1},"10103":{"corners":[{"length":275,"start":175},{"length":275,"start":450},{"length":275,"start":1000},{"length":259,"start":1275}],"course":1,"courseSetStatus":[],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":13500,"raceTrackId":10001,"slopes":[],"straights":[{"end":175,"frontType":1,"start":0},{"end":1000,"frontType":2,"start":725},{"end":1800,"frontType":1,"start":1534}],"surface":1,"turn":1},"10104":{"corners":[{"length":275,"start":375},{"length":275,"start":650},{"length":275,"start":1200},{"length":259,"start":1475}],"course":1,"courseSetStatus":[3],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":13500,"raceTrackId":10001,"slopes":[],"straights":[{"end":375,"frontType":1,"start":0},{"end":1200,"frontType":2,"start":925},{"end":2000,"frontType":1,"start":1734}],"surface":1,"turn":1},"10105":{"corners":[{"length":275,"start":175},{"length":275,"start":450},{"length":275,"start":975},{"length":275,"start":1250},{"length":275,"start":1800},{"length":259,"start":2075}],"course":1,"courseSetStatus":[2],"distance":2600,"distanceType":4,"finishTimeMax":1650000,"finishTimeMin":1576000,"laneMax":13500,"raceTrackId":10001,"slopes":[],"straights":[{"end":175,"frontType":2,"start":0},{"end":975,"frontType":1,"start":725},{"end":1800,"frontType":2,"start":1525},{"end":2600,"frontType":1,"start":2334}],"surface":1,"turn":1},"10106":{"corners":[{"length":230,"start":280},{"length":226,"start":510}],"course":1,"courseSetStatus":[],"distance":1000,"distanceType":1,"finishTimeMax":630000,"finishTimeMin":574000,"laneMax":11000,"raceTrackId":10001,"slopes":[],"straights":[{"end":280,"frontType":2,"start":0},{"end":1000,"frontType":1,"start":736}],"surface":2,"turn":1},"10107":{"corners":[{"length":230,"start":240},{"length":230,"start":470},{"length":230,"start":980},{"length":226,"start":1210}],"course":1,"courseSetStatus":[1],"distance":1700,"distanceType":2,"finishTimeMax":1130000,"finishTimeMin":1014000,"laneMax":11000,"raceTrackId":10001,"slopes":[],"straights":[{"end":240,"frontType":1,"start":0},{"end":980,"frontType":2,"start":700},{"end":1700,"frontType":1,"start":1436}],"surface":2,"turn":1},"10108":{"corners":[{"length":230,"start":200},{"length":230,"start":430},{"length":230,"start":940},{"length":230,"start":1170},{"length":230,"start":1680},{"length":226,"start":1910}],"course":1,"courseSetStatus":[],"distance":2400,"distanceType":3,"finishTimeMax":1560000,"finishTimeMin":1491000,"laneMax":11000,"raceTrackId":10001,"slopes":[],"straights":[{"end":200,"frontType":2,"start":0},{"end":940,"frontType":1,"start":660},{"end":1680,"frontType":2,"start":1408},{"end":2400,"frontType":1,"start":2136}],"surface":2,"turn":1},"10201":{"corners":[{"length":220,"start":310},{"length":208,"start":530}],"course":1,"courseSetStatus":[],"distance":1000,"distanceType":1,"finishTimeMax":570000,"finishTimeMin":547000,"laneMax":14700,"raceTrackId":10002,"slopes":[{"length":555,"slope":10000,"start":0}],"straights":[{"end":310,"frontType":2,"start":0},{"end":1000,"frontType":1,"start":738}],"surface":1,"turn":1},"10202":{"corners":[{"length":220,"start":510},{"length":208,"start":730}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":14700,"raceTrackId":10002,"slopes":[{"length":755,"slope":10000,"start":0}],"straights":[{"end":510,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":938}],"surface":1,"turn":1},"10203":{"corners":[{"length":220,"start":320},{"length":220,"start":540},{"length":220,"start":1110},{"length":208,"start":1330}],"course":1,"courseSetStatus":[3],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":14700,"raceTrackId":10002,"slopes":[{"length":200,"slope":-10000,"start":220},{"length":720,"slope":10000,"start":665}],"straights":[{"end":320,"frontType":1,"start":0},{"end":1110,"frontType":2,"start":760},{"end":1800,"frontType":1,"start":1538}],"surface":1,"turn":1},"10204":{"corners":[{"length":220,"start":520},{"length":220,"start":740},{"length":220,"start":1310},{"length":208,"start":1530}],"course":1,"courseSetStatus":[1],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":14700,"raceTrackId":10002,"slopes":[{"length":200,"slope":-10000,"start":420},{"length":720,"slope":10000,"start":865}],"straights":[{"end":520,"frontType":1,"start":0},{"end":1310,"frontType":2,"start":960},{"end":2000,"frontType":1,"start":1738}],"surface":1,"turn":1},"10205":{"corners":[{"length":240,"start":260},{"length":230,"start":500},{"length":220,"start":1120},{"length":220,"start":1340},{"length":220,"start":1910},{"length":208,"start":2130}],"course":1,"courseSetStatus":[2],"distance":2600,"distanceType":4,"finishTimeMax":1650000,"finishTimeMin":1576000,"laneMax":14700,"raceTrackId":10002,"slopes":[{"length":495,"slope":10000,"start":0},{"length":200,"slope":-10000,"start":970},{"length":720,"slope":10000,"start":1425}],"straights":[{"end":260,"frontType":2,"start":0},{"end":1120,"frontType":1,"start":730},{"end":1910,"frontType":2,"start":1560},{"end":2600,"frontType":1,"start":2338}],"surface":1,"turn":1},"10206":{"corners":[{"length":190,"start":370},{"length":180,"start":560}],"course":1,"courseSetStatus":[],"distance":1000,"distanceType":1,"finishTimeMax":630000,"finishTimeMin":574000,"laneMax":11000,"raceTrackId":10002,"slopes":[],"straights":[{"end":370,"frontType":2,"start":0},{"end":1000,"frontType":1,"start":740}],"surface":2,"turn":1},"10207":{"corners":[{"length":190,"start":350},{"length":190,"start":540},{"length":190,"start":1070},{"length":180,"start":1260}],"course":1,"courseSetStatus":[],"distance":1700,"distanceType":2,"finishTimeMax":1130000,"finishTimeMin":1014000,"laneMax":11000,"raceTrackId":10002,"slopes":[{"length":340,"slope":-10000,"start":275},{"length":670,"slope":10000,"start":615}],"straights":[{"end":350,"frontType":1,"start":0},{"end":1070,"frontType":2,"start":730},{"end":1700,"frontType":1,"start":1440}],"surface":2,"turn":1},"10208":{"corners":[{"length":190,"start":292},{"length":190,"start":482},{"length":190,"start":1040},{"length":190,"start":1230},{"length":190,"start":1770},{"length":180,"start":1960}],"course":1,"courseSetStatus":[2],"distance":2400,"distanceType":3,"finishTimeMax":1560000,"finishTimeMin":1491000,"laneMax":11000,"raceTrackId":10002,"slopes":[],"straights":[{"end":292,"frontType":2,"start":0},{"end":1040,"frontType":1,"start":672},{"end":1770,"frontType":2,"start":1420},{"end":2400,"frontType":1,"start":2140}],"surface":2,"turn":1},"10301":{"corners":[],"course":1,"courseSetStatus":[3],"distance":1000,"distanceType":1,"finishTimeMax":570000,"finishTimeMin":547000,"laneMax":13500,"raceTrackId":10003,"slopes":[],"straights":[{"end":649.9,"frontType":1,"start":0},{"end":1000,"frontType":1,"start":650}],"surface":1,"turn":4},"10302":{"corners":[{"length":200,"start":450},{"length":192,"start":650}],"course":2,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":13500,"raceTrackId":10003,"slopes":[],"straights":[{"end":450,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":842}],"surface":1,"turn":2},"10303":{"corners":[{"length":200,"start":650},{"length":192,"start":850}],"course":2,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":840000,"finishTimeMin":800000,"laneMax":13500,"raceTrackId":10003,"slopes":[],"straights":[{"end":650,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":1042}],"surface":1,"turn":2},"10304":{"corners":[{"length":200,"start":550},{"length":192,"start":750}],"course":3,"courseSetStatus":[],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":908000,"laneMax":13500,"raceTrackId":10003,"slopes":[{"length":350,"slope":10000,"start":250},{"length":300,"slope":-15000,"start":600}],"straights":[{"end":550,"frontType":2,"start":0},{"end":1600,"frontType":1,"start":942}],"surface":1,"turn":2},"10305":{"corners":[{"length":200,"start":750},{"length":192,"start":950}],"course":3,"courseSetStatus":[3],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":13500,"raceTrackId":10003,"slopes":[{"length":350,"slope":10000,"start":450},{"length":300,"slope":-15000,"start":800}],"straights":[{"end":750,"frontType":2,"start":0},{"end":1800,"frontType":1,"start":1142}],"surface":1,"turn":2},"10306":{"corners":[{"length":200,"start":420},{"length":200,"start":620},{"length":200,"start":1250},{"length":192,"start":1450}],"course":2,"courseSetStatus":[2,3],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":13500,"raceTrackId":10003,"slopes":[],"straights":[{"end":420,"frontType":1,"start":0},{"end":1250,"frontType":2,"start":820},{"end":2000,"frontType":1,"start":1642}],"surface":1,"turn":2},"10307":{"corners":[{"length":200,"start":950},{"length":192,"start":1150}],"course":3,"courseSetStatus":[2,3],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":13500,"raceTrackId":10003,"slopes":[{"length":350,"slope":10000,"start":650},{"length":300,"slope":-15000,"start":1000}],"straights":[{"end":950,"frontType":2,"start":0},{"end":2000,"frontType":1,"start":1342}],"surface":1,"turn":2},"10308":{"corners":[{"length":200,"start":650},{"length":200,"start":850},{"length":200,"start":1450},{"length":192,"start":1650}],"course":2,"courseSetStatus":[1],"distance":2200,"distanceType":3,"finishTimeMax":1350000,"finishTimeMin":1302000,"laneMax":13500,"raceTrackId":10003,"slopes":[],"straights":[{"end":650,"frontType":1,"start":0},{"end":1450,"frontType":2,"start":1050},{"end":2200,"frontType":1,"start":1842}],"surface":1,"turn":2},"10309":{"corners":[{"length":200,"start":810},{"length":200,"start":1010},{"length":200,"start":1650},{"length":192,"start":1850}],"course":2,"courseSetStatus":[],"distance":2400,"distanceType":3,"finishTimeMax":1490000,"finishTimeMin":1416000,"laneMax":13500,"raceTrackId":10003,"slopes":[],"straights":[{"end":810,"frontType":1,"start":0},{"end":1650,"frontType":2,"start":1210},{"end":2400,"frontType":1,"start":2042}],"surface":1,"turn":2},"10310":{"corners":[{"length":160,"start":540},{"length":147,"start":700}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":770000,"finishTimeMin":690000,"laneMax":11000,"raceTrackId":10003,"slopes":[],"straights":[{"end":540,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":847}],"surface":2,"turn":2},"10311":{"corners":[{"length":160,"start":400},{"length":160,"start":560},{"length":160,"start":1140},{"length":147,"start":1300}],"course":1,"courseSetStatus":[5],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1081000,"laneMax":11000,"raceTrackId":10003,"slopes":[],"straights":[{"end":400,"frontType":1,"start":0},{"end":1140,"frontType":2,"start":720},{"end":1800,"frontType":1,"start":1447}],"surface":2,"turn":2},"10312":{"corners":[{"length":160,"start":380},{"length":160,"start":540},{"length":160,"start":1120},{"length":160,"start":1280},{"length":160,"start":1850},{"length":160,"start":2010}],"course":1,"courseSetStatus":[],"distance":2500,"distanceType":4,"finishTimeMax":1640000,"finishTimeMin":1591000,"laneMax":11000,"raceTrackId":10003,"slopes":[],"straights":[{"end":380,"frontType":2,"start":0},{"end":1120,"frontType":1,"start":700},{"end":1850,"frontType":2,"start":1440},{"end":2500,"frontType":1,"start":2170}],"surface":2,"turn":2},"10401":{"corners":[{"length":300,"start":420},{"length":188,"start":720}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":13000,"raceTrackId":10004,"slopes":[{"length":100,"slope":15000,"start":180}],"straights":[{"end":420,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":908}],"surface":1,"turn":1},"10402":{"corners":[{"length":200,"start":330},{"length":200,"start":530},{"length":300,"start":1020},{"length":188,"start":1320}],"course":1,"courseSetStatus":[2],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":13000,"raceTrackId":10004,"slopes":[{"length":100,"slope":15000,"start":780}],"straights":[{"end":330,"frontType":1,"start":0},{"end":1020,"frontType":2,"start":730},{"end":1800,"frontType":1,"start":1508}],"surface":1,"turn":1},"10403":{"corners":[{"length":200,"start":530},{"length":200,"start":730},{"length":300,"start":1220},{"length":188,"start":1520}],"course":1,"courseSetStatus":[2],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":13000,"raceTrackId":10004,"slopes":[{"length":100,"slope":15000,"start":980}],"straights":[{"end":530,"frontType":1,"start":0},{"end":1220,"frontType":2,"start":930},{"end":2000,"frontType":1,"start":1708}],"surface":1,"turn":1},"10404":{"corners":[{"length":300,"start":220},{"length":200,"start":520},{"length":200,"start":1130},{"length":200,"start":1330},{"length":300,"start":1820},{"length":188,"start":2120}],"course":1,"courseSetStatus":[],"distance":2600,"distanceType":4,"finishTimeMax":1650000,"finishTimeMin":1576000,"laneMax":13000,"raceTrackId":10004,"slopes":[{"length":80,"slope":15000,"start":0},{"length":100,"slope":15000,"start":1580}],"straights":[{"end":220,"frontType":2,"start":0},{"end":1130,"frontType":1,"start":720},{"end":1820,"frontType":2,"start":1530},{"end":2600,"frontType":1,"start":2308}],"surface":1,"turn":1},"10405":{"corners":[{"length":210,"start":500},{"length":145,"start":710}],"course":1,"courseSetStatus":[],"distance":1150,"distanceType":1,"finishTimeMax":720000,"finishTimeMin":666000,"laneMax":11500,"raceTrackId":10004,"slopes":[],"straights":[{"end":500,"frontType":2,"start":0},{"end":1150,"frontType":1,"start":855}],"surface":2,"turn":1},"10406":{"corners":[{"length":170,"start":360},{"length":170,"start":530},{"length":210,"start":1050},{"length":145,"start":1260}],"course":1,"courseSetStatus":[3],"distance":1700,"distanceType":2,"finishTimeMax":1130000,"finishTimeMin":1014000,"laneMax":11500,"raceTrackId":10004,"slopes":[{"length":320,"slope":-10000,"start":285}],"straights":[{"end":360,"frontType":1,"start":0},{"end":1050,"frontType":2,"start":700},{"end":1700,"frontType":1,"start":1405}],"surface":2,"turn":1},"10407":{"corners":[{"length":210,"start":310},{"length":160,"start":520},{"length":170,"start":1060},{"length":170,"start":1230},{"length":210,"start":1750},{"length":145,"start":1960}],"course":1,"courseSetStatus":[2],"distance":2400,"distanceType":3,"finishTimeMax":1560000,"finishTimeMin":1491000,"laneMax":11500,"raceTrackId":10004,"slopes":[],"straights":[{"end":310,"frontType":2,"start":0},{"end":1060,"frontType":1,"start":680},{"end":1750,"frontType":2,"start":1400},{"end":2400,"frontType":1,"start":2105}],"surface":2,"turn":1},"10501":{"corners":[{"length":350,"start":300},{"length":240,"start":650}],"course":3,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":200,"slope":-15000,"start":0},{"length":110,"slope":20000,"start":1025}],"straights":[{"end":1200,"frontType":1,"start":890}],"surface":1,"turn":1},"10502":{"corners":[{"length":450,"start":50},{"length":350,"start":700},{"length":240,"start":1050}],"course":3,"courseSetStatus":[3],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":908000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":300,"slope":-15000,"start":300},{"length":110,"slope":20000,"start":1425}],"straights":[{"end":1600,"frontType":1,"start":1290}],"surface":1,"turn":1},"10503":{"corners":[{"length":250,"start":175},{"length":250,"start":425},{"length":250,"start":1000},{"length":240,"start":1250}],"course":2,"courseSetStatus":[],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":35,"slope":20000,"start":1},{"length":200,"slope":15000,"start":125},{"length":400,"slope":-15000,"start":425},{"length":110,"slope":20000,"start":1625}],"straights":[{"end":175,"frontType":1,"start":0},{"end":1000,"frontType":2,"start":675},{"end":1800,"frontType":1,"start":1490}],"surface":1,"turn":1},"10504":{"corners":[{"length":250,"start":375},{"length":250,"start":625},{"length":250,"start":1200},{"length":240,"start":1450}],"course":2,"courseSetStatus":[1],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":110,"slope":20000,"start":125},{"length":200,"slope":15000,"start":325},{"length":400,"slope":-15000,"start":625},{"length":110,"slope":20000,"start":1825}],"straights":[{"end":375,"frontType":1,"start":0},{"end":1200,"frontType":2,"start":875},{"end":2000,"frontType":1,"start":1690}],"surface":1,"turn":1},"10505":{"corners":[{"length":247,"start":403},{"length":450,"start":650},{"length":350,"start":1300},{"length":240,"start":1650}],"course":3,"courseSetStatus":[2,4],"distance":2200,"distanceType":3,"finishTimeMax":1350000,"finishTimeMin":1302000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":110,"slope":20000,"start":153},{"length":200,"slope":15000,"start":353},{"length":300,"slope":-15000,"start":900},{"length":110,"slope":20000,"start":2025}],"straights":[{"end":403,"frontType":1,"start":0},{"end":2200,"frontType":1,"start":1890}],"surface":1,"turn":1},"10506":{"corners":[{"length":146,"start":100},{"length":250,"start":246},{"length":250,"start":875},{"length":250,"start":1125},{"length":250,"start":1700},{"length":240,"start":1950}],"course":2,"courseSetStatus":[2,4],"distance":2500,"distanceType":4,"finishTimeMax":1570000,"finishTimeMin":1487000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":110,"slope":20000,"start":621},{"length":200,"slope":15000,"start":825},{"length":400,"slope":-15000,"start":1125},{"length":110,"slope":20000,"start":2325}],"straights":[{"end":875,"frontType":1,"start":496},{"end":1700,"frontType":2,"start":1375},{"end":2500,"frontType":1,"start":2190}],"surface":1,"turn":1},"10507":{"corners":[{"length":250,"start":290},{"length":250,"start":540},{"length":250,"start":1115},{"length":250,"start":1365},{"length":250,"start":1975},{"length":250,"start":2225},{"length":250,"start":2800},{"length":240,"start":3050}],"course":2,"courseSetStatus":[2],"distance":3600,"distanceType":4,"finishTimeMax":2270000,"finishTimeMin":2231000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":110,"slope":20000,"start":40},{"length":200,"slope":15000,"start":240},{"length":400,"slope":-15000,"start":540},{"length":110,"slope":20000,"start":1740},{"length":200,"slope":15000,"start":1925},{"length":400,"slope":-15000,"start":2225},{"length":110,"slope":20000,"start":3425}],"straights":[{"end":290,"frontType":1,"start":0},{"end":1115,"frontType":2,"start":790},{"end":1975,"frontType":1,"start":1615},{"end":2800,"frontType":2,"start":2475},{"end":3600,"frontType":1,"start":3290}],"surface":1,"turn":1},"10508":{"corners":[{"length":200,"start":500},{"length":192,"start":700}],"course":1,"courseSetStatus":[3],"distance":1200,"distanceType":1,"finishTimeMax":770000,"finishTimeMin":690000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":175,"slope":-15000,"start":175},{"length":175,"slope":15000,"start":1000}],"straights":[{"end":500,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":892}],"surface":2,"turn":1},"10509":{"corners":[{"length":200,"start":350},{"length":200,"start":550},{"length":200,"start":1100},{"length":192,"start":1300}],"course":1,"courseSetStatus":[3],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1081000,"laneMax":12000,"raceTrackId":10005,"slopes":[{"length":175,"slope":15000,"start":100},{"length":175,"slope":10000,"start":350},{"length":175,"slope":-15000,"start":775},{"length":175,"slope":15000,"start":1600}],"straights":[{"end":350,"frontType":1,"start":0},{"end":1100,"frontType":1,"start":750},{"end":1800,"frontType":1,"start":1492}],"surface":2,"turn":1},"10510":{"corners":[{"length":200,"start":200},{"length":200,"start":400},{"length":200,"start":950},{"length":200,"start":1150},{"length":200,"start":1700},{"length":192,"start":1900}],"course":1,"courseSetStatus":[2],"distance":2400,"distanceType":3,"finishTimeMax":1560000,"finishTimeMin":1491000,"laneMax":12000,"raceTrackId":10005,"slopes":[],"straights":[{"end":200,"frontType":2,"start":0},{"end":950,"frontType":1,"start":600},{"end":1700,"frontType":2,"start":1350},{"end":2400,"frontType":1,"start":2092}],"surface":2,"turn":1},"10511":{"corners":[{"length":200,"start":300},{"length":200,"start":500},{"length":200,"start":1050},{"length":200,"start":1250},{"length":200,"start":1800},{"length":192,"start":2000}],"course":1,"courseSetStatus":[],"distance":2500,"distanceType":4,"finishTimeMax":1640000,"finishTimeMin":1591000,"laneMax":12000,"raceTrackId":10005,"slopes":[],"straights":[{"end":300,"frontType":2,"start":0},{"end":1050,"frontType":1,"start":700},{"end":1800,"frontType":2,"start":1450},{"end":2500,"frontType":1,"start":2192}],"surface":2,"turn":1},"10601":{"corners":[{"length":275,"start":350},{"length":250,"start":625}],"course":1,"courseSetStatus":[2,3],"distance":1400,"distanceType":1,"finishTimeMax":840000,"finishTimeMin":800000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":75,"slope":20000,"start":125},{"length":250,"slope":-15000,"start":250},{"length":150,"slope":15000,"start":950}],"straights":[{"end":350,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":875}],"surface":1,"turn":2},"10602":{"corners":[{"length":275,"start":550},{"length":250,"start":825}],"course":1,"courseSetStatus":[2,4],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":908000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":75,"slope":20000,"start":325},{"length":250,"slope":-15000,"start":450},{"length":150,"slope":15000,"start":1150}],"straights":[{"end":550,"frontType":2,"start":0},{"end":1600,"frontType":1,"start":1075}],"surface":1,"turn":2},"10603":{"corners":[{"length":250,"start":75},{"length":275,"start":750},{"length":250,"start":1025}],"course":1,"courseSetStatus":[1],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":75,"slope":20000,"start":525},{"length":250,"slope":-15000,"start":650},{"length":150,"slope":15000,"start":1350}],"straights":[{"end":750,"frontType":2,"start":325},{"end":1800,"frontType":1,"start":1275}],"surface":1,"turn":2},"10604":{"corners":[{"length":200,"start":200},{"length":275,"start":950},{"length":250,"start":1225}],"course":1,"courseSetStatus":[],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":75,"slope":20000,"start":725},{"length":250,"slope":-15000,"start":850},{"length":150,"slope":15000,"start":1550}],"straights":[{"end":950,"frontType":2,"start":400},{"end":2000,"frontType":1,"start":1475}],"surface":1,"turn":2},"10605":{"corners":[{"length":250,"start":225},{"length":325,"start":475},{"length":275,"start":1250},{"length":250,"start":1525}],"course":1,"courseSetStatus":[3],"distance":2300,"distanceType":3,"finishTimeMax":1430000,"finishTimeMin":1393000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":75,"slope":20000,"start":1025},{"length":250,"slope":-15000,"start":1150},{"length":150,"slope":15000,"start":1850}],"straights":[{"end":225,"frontType":1,"start":0},{"end":1250,"frontType":2,"start":800},{"end":2300,"frontType":1,"start":1775}],"surface":1,"turn":2},"10606":{"corners":[{"length":250,"start":325},{"length":325,"start":575},{"length":275,"start":1350},{"length":250,"start":1625}],"course":1,"courseSetStatus":[],"distance":2400,"distanceType":3,"finishTimeMax":1490000,"finishTimeMin":1416000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":40,"slope":15000,"start":0},{"length":75,"slope":20000,"start":1125},{"length":250,"slope":-15000,"start":1250},{"length":150,"slope":15000,"start":1950}],"straights":[{"end":325,"frontType":1,"start":0},{"end":1350,"frontType":2,"start":900},{"end":2400,"frontType":1,"start":1875}],"surface":1,"turn":2},"10607":{"corners":[{"length":250,"start":425},{"length":325,"start":675},{"length":275,"start":1450},{"length":250,"start":1725}],"course":1,"courseSetStatus":[2],"distance":2500,"distanceType":4,"finishTimeMax":1570000,"finishTimeMin":1487000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":140,"slope":15000,"start":0},{"length":75,"slope":20000,"start":1225},{"length":250,"slope":-15000,"start":1350},{"length":150,"slope":15000,"start":2050}],"straights":[{"end":425,"frontType":1,"start":0},{"end":1450,"frontType":2,"start":1000},{"end":2500,"frontType":1,"start":1975}],"surface":1,"turn":2},"10608":{"corners":[{"length":275,"start":292},{"length":275,"start":567},{"length":250,"start":1325},{"length":325,"start":1575},{"length":275,"start":2350},{"length":250,"start":2625}],"course":1,"courseSetStatus":[],"distance":3400,"distanceType":4,"finishTimeMax":2140000,"finishTimeMin":2099000,"laneMax":15000,"raceTrackId":10006,"slopes":[{"length":75,"slope":20000,"start":67},{"length":250,"slope":-15000,"start":192},{"length":150,"slope":15000,"start":892},{"length":75,"slope":20000,"start":2125},{"length":250,"slope":-15000,"start":2250},{"length":150,"slope":15000,"start":2950}],"straights":[{"end":292,"frontType":2,"start":0},{"end":1325,"frontType":1,"start":842},{"end":2350,"frontType":2,"start":1900},{"end":3400,"frontType":1,"start":2875}],"surface":1,"turn":2},"10609":{"corners":[{"length":225,"start":350},{"length":224,"start":575}],"course":1,"courseSetStatus":[1],"distance":1300,"distanceType":1,"finishTimeMax":820000,"finishTimeMin":766000,"laneMax":12500,"raceTrackId":10006,"slopes":[{"length":200,"slope":-10000,"start":275},{"length":250,"slope":15000,"start":800}],"straights":[{"end":350,"frontType":2,"start":0},{"end":1300,"frontType":1,"start":799}],"surface":2,"turn":2},"10610":{"corners":[{"length":225,"start":450},{"length":224,"start":675}],"course":1,"courseSetStatus":[2],"distance":1400,"distanceType":1,"finishTimeMax":940000,"finishTimeMin":808000,"laneMax":12500,"raceTrackId":10006,"slopes":[{"length":200,"slope":-10000,"start":375},{"length":250,"slope":15000,"start":900}],"straights":[{"end":450,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":899}],"surface":2,"turn":2},"10611":{"corners":[{"length":225,"start":650},{"length":224,"start":875}],"course":1,"courseSetStatus":[1,2],"distance":1600,"distanceType":2,"finishTimeMax":1080000,"finishTimeMin":941000,"laneMax":12500,"raceTrackId":10006,"slopes":[{"length":200,"slope":-10000,"start":575},{"length":250,"slope":15000,"start":1100}],"straights":[{"end":650,"frontType":2,"start":0},{"end":1600,"frontType":1,"start":1099}],"surface":2,"turn":2},"10612":{"corners":[{"length":250,"start":200},{"length":250,"start":450},{"length":225,"start":1150},{"length":224,"start":1375}],"course":1,"courseSetStatus":[],"distance":2100,"distanceType":3,"finishTimeMax":1330000,"finishTimeMin":1274000,"laneMax":12500,"raceTrackId":10006,"slopes":[{"length":200,"slope":-10000,"start":1075},{"length":250,"slope":15000,"start":1600}],"straights":[{"end":200,"frontType":1,"start":0},{"end":1150,"frontType":2,"start":700},{"end":2100,"frontType":1,"start":1599}],"surface":2,"turn":2},"10613":{"corners":[{"length":250,"start":500},{"length":250,"start":750},{"length":225,"start":1450},{"length":225,"start":1675},{"length":500,"start":2348}],"course":1,"courseSetStatus":[2],"distance":2400,"distanceType":3,"finishTimeMax":1560000,"finishTimeMin":1491000,"laneMax":12500,"raceTrackId":10006,"slopes":[],"straights":[{"end":500,"frontType":1,"start":0},{"end":1450,"frontType":2,"start":1000},{"end":2400,"frontType":1,"start":1900}],"surface":2,"turn":2},"10701":{"corners":[{"length":250,"start":300},{"length":238,"start":550}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":14400,"raceTrackId":10007,"slopes":[{"length":775,"slope":-10000,"start":100},{"length":100,"slope":20000,"start":875}],"straights":[{"end":300,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":788}],"surface":1,"turn":2},"10702":{"corners":[{"length":250,"start":500},{"length":238,"start":750}],"course":1,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":840000,"finishTimeMin":800000,"laneMax":14400,"raceTrackId":10007,"slopes":[{"length":775,"slope":-10000,"start":300},{"length":100,"slope":20000,"start":1075}],"straights":[{"end":500,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":988}],"surface":1,"turn":2},"10703":{"corners":[{"length":150,"start":150},{"length":250,"start":700},{"length":238,"start":950}],"course":1,"courseSetStatus":[1],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":908000,"laneMax":14400,"raceTrackId":10007,"slopes":[{"length":775,"slope":-10000,"start":500},{"length":100,"slope":20000,"start":1275}],"straights":[{"end":700,"frontType":2,"start":300},{"end":1600,"frontType":1,"start":1188}],"surface":1,"turn":2},"10704":{"corners":[{"length":200,"start":300},{"length":200,"start":500},{"length":250,"start":1100},{"length":238,"start":1350}],"course":1,"courseSetStatus":[],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":14400,"raceTrackId":10007,"slopes":[{"length":50,"slope":20000,"start":0},{"length":775,"slope":-10000,"start":900},{"length":100,"slope":20000,"start":1675}],"straights":[{"end":300,"frontType":1,"start":0},{"end":1100,"frontType":2,"start":700},{"end":2000,"frontType":1,"start":1588}],"surface":1,"turn":2},"10705":{"corners":[{"length":200,"start":500},{"length":200,"start":700},{"length":250,"start":1300},{"length":238,"start":1550}],"course":1,"courseSetStatus":[2],"distance":2200,"distanceType":3,"finishTimeMax":1350000,"finishTimeMin":1302000,"laneMax":14400,"raceTrackId":10007,"slopes":[{"length":150,"slope":-10000,"start":0},{"length":100,"slope":20000,"start":150},{"length":775,"slope":-10000,"start":1100},{"length":100,"slope":20000,"start":1875}],"straights":[{"end":500,"frontType":1,"start":0},{"end":1300,"frontType":2,"start":900},{"end":2200,"frontType":1,"start":1788}],"surface":1,"turn":2},"10706":{"corners":[{"length":200,"start":400},{"length":190,"start":600}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":770000,"finishTimeMin":690000,"laneMax":13000,"raceTrackId":10007,"slopes":[],"straights":[{"end":400,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":790}],"surface":2,"turn":2},"10707":{"corners":[{"length":200,"start":600},{"length":190,"start":800}],"course":1,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":940000,"finishTimeMin":808000,"laneMax":13000,"raceTrackId":10007,"slopes":[{"length":600,"slope":-15000,"start":425},{"length":150,"slope":15000,"start":1025}],"straights":[{"end":600,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":990}],"surface":2,"turn":2},"10708":{"corners":[{"length":165,"start":270},{"length":165,"start":435},{"length":200,"start":1000},{"length":190,"start":1200}],"course":1,"courseSetStatus":[2],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1081000,"laneMax":13000,"raceTrackId":10007,"slopes":[{"length":50,"slope":15000,"start":0},{"length":600,"slope":-15000,"start":825},{"length":150,"slope":15000,"start":1425}],"straights":[{"end":270,"frontType":1,"start":0},{"end":1000,"frontType":2,"start":600},{"end":1800,"frontType":1,"start":1390}],"surface":2,"turn":2},"10709":{"corners":[{"length":165,"start":370},{"length":165,"start":535},{"length":200,"start":1100},{"length":190,"start":1300}],"course":1,"courseSetStatus":[],"distance":1900,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1142000,"laneMax":13000,"raceTrackId":10007,"slopes":[],"straights":[{"end":370,"frontType":1,"start":0},{"end":1100,"frontType":2,"start":700},{"end":1900,"frontType":1,"start":1490}],"surface":2,"turn":2},"10801":{"corners":[{"length":275,"start":320},{"length":277,"start":595}],"course":2,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":175,"slope":15000,"start":120},{"length":150,"slope":-15000,"start":420}],"straights":[{"end":320,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":872}],"surface":1,"turn":1},"10802":{"corners":[{"length":275,"start":520},{"length":277,"start":795}],"course":2,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":840000,"finishTimeMin":800000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":175,"slope":15000,"start":320},{"length":150,"slope":-15000,"start":620}],"straights":[{"end":520,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":1072}],"surface":1,"turn":1},"10803":{"corners":[{"length":250,"start":500},{"length":247,"start":750}],"course":3,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":840000,"finishTimeMin":800000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":100,"slope":20000,"start":250},{"length":225,"slope":10000,"start":350},{"length":150,"slope":-20000,"start":575}],"straights":[{"end":500,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":997}],"surface":1,"turn":1},"10804":{"corners":[{"length":275,"start":720},{"length":277,"start":995}],"course":2,"courseSetStatus":[1],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":908000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":175,"slope":15000,"start":520},{"length":150,"slope":-15000,"start":820}],"straights":[{"end":720,"frontType":2,"start":200},{"end":1600,"frontType":1,"start":1272}],"surface":1,"turn":1},"10805":{"corners":[{"length":250,"start":700},{"length":247,"start":950}],"course":3,"courseSetStatus":[1],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":908000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":100,"slope":20000,"start":450},{"length":225,"slope":10000,"start":550},{"length":150,"slope":-20000,"start":775}],"straights":[{"end":700,"frontType":2,"start":200},{"end":1600,"frontType":1,"start":1197}],"surface":1,"turn":1},"10806":{"corners":[{"length":250,"start":900},{"length":247,"start":1150}],"course":3,"courseSetStatus":[],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":100,"slope":20000,"start":650},{"length":225,"slope":10000,"start":750},{"length":150,"slope":-20000,"start":975}],"straights":[{"end":900,"frontType":2,"start":400},{"end":1800,"frontType":1,"start":1397}],"surface":1,"turn":1},"10807":{"corners":[{"length":185,"start":400},{"length":185,"start":585},{"length":275,"start":1120},{"length":277,"start":1395}],"course":2,"courseSetStatus":[3],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":175,"slope":15000,"start":970},{"length":150,"slope":-15000,"start":1270}],"straights":[{"end":400,"frontType":1,"start":0},{"end":1120,"frontType":2,"start":770},{"end":2000,"frontType":1,"start":1672}],"surface":1,"turn":1},"10808":{"corners":[{"length":200,"start":400},{"length":200,"start":600},{"length":250,"start":1300},{"length":247,"start":1550}],"course":3,"courseSetStatus":[1],"distance":2200,"distanceType":3,"finishTimeMax":1350000,"finishTimeMin":1302000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":100,"slope":20000,"start":1050},{"length":225,"slope":10000,"start":1150},{"length":150,"slope":-20000,"start":1375}],"straights":[{"end":400,"frontType":1,"start":0},{"end":1300,"frontType":2,"start":800},{"end":2200,"frontType":1,"start":1797}],"surface":1,"turn":1},"10809":{"corners":[{"length":200,"start":600},{"length":200,"start":800},{"length":250,"start":1500},{"length":247,"start":1750}],"course":3,"courseSetStatus":[3],"distance":2400,"distanceType":3,"finishTimeMax":1490000,"finishTimeMin":1416000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":100,"slope":20000,"start":1250},{"length":225,"slope":10000,"start":1350},{"length":150,"slope":-20000,"start":1575}],"straights":[{"end":600,"frontType":1,"start":0},{"end":1500,"frontType":2,"start":1000},{"end":2400,"frontType":1,"start":1997}],"surface":1,"turn":1},"10810":{"corners":[{"length":250,"start":261},{"length":250,"start":511},{"length":200,"start":1250},{"length":200,"start":1450},{"length":250,"start":2100},{"length":247,"start":2350}],"course":3,"courseSetStatus":[3,5],"distance":3000,"distanceType":4,"finishTimeMax":1900000,"finishTimeMin":1815000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":100,"slope":20000,"start":11},{"length":225,"slope":10000,"start":111},{"length":150,"slope":-20000,"start":336},{"length":100,"slope":20000,"start":1850},{"length":225,"slope":10000,"start":1950},{"length":150,"slope":-20000,"start":2175}],"straights":[{"end":261,"frontType":2,"start":0},{"end":1250,"frontType":1,"start":761},{"end":2100,"frontType":2,"start":1650},{"end":3000,"frontType":1,"start":2597}],"surface":1,"turn":1},"10811":{"corners":[{"length":250,"start":458},{"length":250,"start":708},{"length":200,"start":1450},{"length":200,"start":1650},{"length":250,"start":2300},{"length":247,"start":2550}],"course":3,"courseSetStatus":[],"distance":3200,"distanceType":4,"finishTimeMax":2040000,"finishTimeMin":1930000,"laneMax":14100,"raceTrackId":10008,"slopes":[{"length":100,"slope":20000,"start":208},{"length":225,"slope":10000,"start":308},{"length":150,"slope":-20000,"start":533},{"length":100,"slope":20000,"start":2050},{"length":225,"slope":10000,"start":2150},{"length":150,"slope":-20000,"start":2375}],"straights":[{"end":458,"frontType":2,"start":0},{"end":1450,"frontType":1,"start":958},{"end":2300,"frontType":2,"start":1850},{"end":3200,"frontType":1,"start":2797}],"surface":1,"turn":1},"10812":{"corners":[{"length":225,"start":400},{"length":246,"start":625}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":770000,"finishTimeMin":690000,"laneMax":13000,"raceTrackId":10008,"slopes":[{"length":200,"slope":15000,"start":175},{"length":200,"slope":-15000,"start":475}],"straights":[{"end":400,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":871}],"surface":2,"turn":1},"10813":{"corners":[{"length":225,"start":600},{"length":246,"start":825}],"course":1,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":940000,"finishTimeMin":808000,"laneMax":13000,"raceTrackId":10008,"slopes":[{"length":200,"slope":15000,"start":375},{"length":200,"slope":-15000,"start":675}],"straights":[{"end":600,"frontType":2,"start":100},{"end":1400,"frontType":1,"start":1071}],"surface":2,"turn":1},"10814":{"corners":[{"length":150,"start":300},{"length":150,"start":450},{"length":225,"start":1000},{"length":246,"start":1225}],"course":1,"courseSetStatus":[],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1081000,"laneMax":13000,"raceTrackId":10008,"slopes":[{"length":200,"slope":15000,"start":775},{"length":200,"slope":-15000,"start":1075}],"straights":[{"end":300,"frontType":1,"start":0},{"end":1000,"frontType":2,"start":600},{"end":1800,"frontType":1,"start":1471}],"surface":2,"turn":1},"10815":{"corners":[{"length":150,"start":400},{"length":150,"start":550},{"length":225,"start":1100},{"length":246,"start":1325}],"course":1,"courseSetStatus":[],"distance":1900,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1142000,"laneMax":13000,"raceTrackId":10008,"slopes":[{"length":200,"slope":15000,"start":875},{"length":200,"slope":-15000,"start":1175}],"straights":[{"end":400,"frontType":1,"start":0},{"end":1100,"frontType":2,"start":700},{"end":1900,"frontType":1,"start":1571}],"surface":2,"turn":1},"10901":{"corners":[{"length":300,"start":250},{"length":294,"start":550}],"course":2,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":595,"slope":-10000,"start":400},{"length":125,"slope":20000,"start":1000}],"straights":[{"end":250,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":844}],"surface":1,"turn":1},"10902":{"corners":[{"length":300,"start":450},{"length":294,"start":750}],"course":2,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":840000,"finishTimeMin":800000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":595,"slope":-10000,"start":600},{"length":125,"slope":20000,"start":1200}],"straights":[{"end":450,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":1044}],"surface":1,"turn":1},"10903":{"corners":[{"length":350,"start":450},{"length":327,"start":800}],"course":3,"courseSetStatus":[3],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":908000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":400,"slope":-10000,"start":950},{"length":120,"slope":20000,"start":1405}],"straights":[{"end":450,"frontType":2,"start":0},{"end":1600,"frontType":1,"start":1127}],"surface":1,"turn":1},"10904":{"corners":[{"length":350,"start":650},{"length":327,"start":1000}],"course":3,"courseSetStatus":[3],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":400,"slope":-10000,"start":1150},{"length":120,"slope":20000,"start":1605}],"straights":[{"end":650,"frontType":2,"start":0},{"end":1800,"frontType":1,"start":1327}],"surface":1,"turn":1},"10905":{"corners":[{"length":190,"start":370},{"length":190,"start":560},{"length":300,"start":1050},{"length":294,"start":1350}],"course":2,"courseSetStatus":[4],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":140,"slope":-10000,"start":0},{"length":125,"slope":20000,"start":145},{"length":595,"slope":-10000,"start":1200},{"length":125,"slope":20000,"start":1800}],"straights":[{"end":370,"frontType":1,"start":0},{"end":1050,"frontType":2,"start":750},{"end":2000,"frontType":1,"start":1644}],"surface":1,"turn":1},"10906":{"corners":[{"length":190,"start":520},{"length":190,"start":710},{"length":300,"start":1250},{"length":294,"start":1550}],"course":2,"courseSetStatus":[1],"distance":2200,"distanceType":3,"finishTimeMax":1350000,"finishTimeMin":1302000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":290,"slope":-10000,"start":0},{"length":125,"slope":20000,"start":295},{"length":595,"slope":-10000,"start":1400},{"length":125,"slope":20000,"start":2000}],"straights":[{"end":520,"frontType":1,"start":0},{"end":1250,"frontType":2,"start":900},{"end":2200,"frontType":1,"start":1844}],"surface":1,"turn":1},"10907":{"corners":[{"length":190,"start":382},{"length":190,"start":558},{"length":350,"start":1250},{"length":327,"start":1600}],"course":3,"courseSetStatus":[3],"distance":2400,"distanceType":3,"finishTimeMax":1490000,"finishTimeMin":1416000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":132,"slope":-10000,"start":0},{"length":120,"slope":20000,"start":187},{"length":400,"slope":-10000,"start":1750},{"length":120,"slope":20000,"start":2205}],"straights":[{"end":1250,"frontType":2,"start":750},{"end":2400,"frontType":1,"start":1927}],"surface":1,"turn":1},"10908":{"corners":[{"length":190,"start":570},{"length":190,"start":760},{"length":350,"start":1450},{"length":327,"start":1800}],"course":3,"courseSetStatus":[],"distance":2600,"distanceType":4,"finishTimeMax":1650000,"finishTimeMin":1576000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":315,"slope":-10000,"start":0},{"length":120,"slope":20000,"start":370},{"length":400,"slope":-10000,"start":1950},{"length":120,"slope":20000,"start":2405}],"straights":[{"end":570,"frontType":1,"start":0},{"end":1450,"frontType":2,"start":950},{"end":2600,"frontType":1,"start":2127}],"surface":1,"turn":1},"10909":{"corners":[{"length":300,"start":348},{"length":300,"start":648},{"length":190,"start":1320},{"length":190,"start":1510},{"length":300,"start":2050},{"length":294,"start":2350}],"course":2,"courseSetStatus":[3],"distance":3000,"distanceType":4,"finishTimeMax":1900000,"finishTimeMin":1815000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":595,"slope":-10000,"start":498},{"length":125,"slope":20000,"start":1095},{"length":595,"slope":-10000,"start":2200},{"length":125,"slope":20000,"start":2800}],"straights":[{"end":348,"frontType":2,"start":0},{"end":1320,"frontType":1,"start":948},{"end":2050,"frontType":2,"start":1700},{"end":3000,"frontType":1,"start":2644}],"surface":1,"turn":1},"10910":{"corners":[{"length":250,"start":350},{"length":248,"start":600}],"course":1,"courseSetStatus":[],"distance":1200,"distanceType":1,"finishTimeMax":770000,"finishTimeMin":690000,"laneMax":12000,"raceTrackId":10009,"slopes":[],"straights":[{"end":350,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":848}],"surface":2,"turn":1},"10911":{"corners":[{"length":250,"start":550},{"length":248,"start":800}],"course":1,"courseSetStatus":[],"distance":1400,"distanceType":1,"finishTimeMax":940000,"finishTimeMin":808000,"laneMax":12000,"raceTrackId":10009,"slopes":[{"length":125,"slope":15000,"start":1200}],"straights":[{"end":550,"frontType":2,"start":0},{"end":1400,"frontType":1,"start":1048}],"surface":2,"turn":1},"10912":{"corners":[{"length":150,"start":330},{"length":150,"start":480},{"length":250,"start":950},{"length":248,"start":1200}],"course":1,"courseSetStatus":[],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1081000,"laneMax":12000,"raceTrackId":10009,"slopes":[{"length":125,"slope":15000,"start":105},{"length":125,"slope":15000,"start":1599}],"straights":[{"end":330,"frontType":1,"start":0},{"end":950,"frontType":2,"start":630},{"end":1800,"frontType":1,"start":1448}],"surface":2,"turn":1},"10913":{"corners":[{"length":150,"start":500},{"length":150,"start":650},{"length":250,"start":1150},{"length":248,"start":1400}],"course":1,"courseSetStatus":[2,3],"distance":2000,"distanceType":3,"finishTimeMax":1290000,"finishTimeMin":1219000,"laneMax":12000,"raceTrackId":10009,"slopes":[{"length":125,"slope":15000,"start":275},{"length":125,"slope":15000,"start":1800}],"straights":[{"end":500,"frontType":1,"start":0},{"end":1150,"frontType":2,"start":800},{"end":2000,"frontType":1,"start":1648}],"surface":2,"turn":1},"10914":{"corners":[{"length":350,"start":370},{"length":350,"start":720},{"length":190,"start":1520},{"length":190,"start":1710},{"length":300,"start":2250},{"length":294,"start":2550}],"course":4,"courseSetStatus":[],"distance":3200,"distanceType":4,"finishTimeMax":2040000,"finishTimeMin":1930000,"laneMax":12500,"raceTrackId":10009,"slopes":[{"length":400,"slope":-10000,"start":870},{"length":120,"slope":20000,"start":1325},{"length":595,"slope":-10000,"start":2400},{"length":125,"slope":20000,"start":3000}],"straights":[{"end":370,"frontType":2,"start":0},{"end":1520,"frontType":1,"start":1070},{"end":2250,"frontType":2,"start":1900},{"end":3200,"frontType":1,"start":2844}],"surface":1,"turn":1},"11001":{"corners":[{"length":205,"start":500},{"length":202,"start":705}],"course":1,"courseSetStatus":[1],"distance":1200,"distanceType":1,"finishTimeMax":710000,"finishTimeMin":675000,"laneMax":14500,"raceTrackId":10010,"slopes":[{"length":60,"slope":-15000,"start":0}],"straights":[{"end":500,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":907}],"surface":1,"turn":1},"11002":{"corners":[{"length":205,"start":290},{"length":205,"start":495},{"length":205,"start":1100},{"length":202,"start":1305}],"course":1,"courseSetStatus":[],"distance":1800,"distanceType":2,"finishTimeMax":1100000,"finishTimeMin":1044000,"laneMax":14500,"raceTrackId":10010,"slopes":[{"length":255,"slope":15000,"start":280}],"straights":[{"end":290,"frontType":1,"start":0},{"end":1100,"frontType":2,"start":700},{"end":1800,"frontType":1,"start":1507}],"surface":1,"turn":1},"11003":{"corners":[{"length":205,"start":490},{"length":205,"start":695},{"length":205,"start":1300},{"length":202,"start":1505}],"course":1,"courseSetStatus":[3],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1171000,"laneMax":14500,"raceTrackId":10010,"slopes":[{"length":255,"slope":15000,"start":480}],"straights":[{"end":490,"frontType":1,"start":0},{"end":1300,"frontType":2,"start":900},{"end":2000,"frontType":1,"start":1707}],"surface":1,"turn":1},"11004":{"corners":[{"length":205,"start":309},{"length":205,"start":514},{"length":205,"start":1110},{"length":205,"start":1315},{"length":205,"start":1900},{"length":202,"start":2105}],"course":1,"courseSetStatus":[2],"distance":2600,"distanceType":4,"finishTimeMax":1650000,"finishTimeMin":1576000,"laneMax":14500,"raceTrackId":10010,"slopes":[{"length":255,"slope":15000,"start":1100}],"straights":[{"end":309,"frontType":2,"start":0},{"end":1110,"frontType":1,"start":719},{"end":1900,"frontType":2,"start":1520},{"end":2600,"frontType":1,"start":2307}],"surface":1,"turn":1},"11005":{"corners":[{"length":180,"start":360},{"length":169,"start":540}],"course":1,"courseSetStatus":[1],"distance":1000,"distanceType":1,"finishTimeMax":630000,"finishTimeMin":574000,"laneMax":12000,"raceTrackId":10010,"slopes":[],"straights":[{"end":360,"frontType":2,"start":0},{"end":1000,"frontType":1,"start":709}],"surface":2,"turn":1},"11006":{"corners":[{"length":180,"start":340},{"length":180,"start":520},{"length":180,"start":1060},{"length":169,"start":1240}],"course":1,"courseSetStatus":[],"distance":1700,"distanceType":2,"finishTimeMax":1130000,"finishTimeMin":1014000,"laneMax":12000,"raceTrackId":10010,"slopes":[{"length":150,"slope":15000,"start":370}],"straights":[{"end":340,"frontType":1,"start":0},{"end":1060,"frontType":2,"start":700},{"end":1700,"frontType":1,"start":1409}],"surface":2,"turn":1},"11007":{"corners":[{"length":180,"start":312},{"length":180,"start":492},{"length":180,"start":1040},{"length":180,"start":1220},{"length":180,"start":1760},{"length":169,"start":1940}],"course":1,"courseSetStatus":[],"distance":2400,"distanceType":3,"finishTimeMax":1560000,"finishTimeMin":1491000,"laneMax":12000,"raceTrackId":10010,"slopes":[],"straights":[{"end":312,"frontType":2,"start":0},{"end":1040,"frontType":1,"start":672},{"end":1760,"frontType":2,"start":1400},{"end":2400,"frontType":1,"start":2109}],"surface":2,"turn":1},"11101":{"corners":[{"length":150,"start":500},{"length":164,"start":650}],"course":1,"courseSetStatus":[4,5],"distance":1200,"distanceType":1,"finishTimeMax":770000,"finishTimeMin":690000,"laneMax":12000,"raceTrackId":10101,"slopes":[],"straights":[{"end":500,"frontType":2,"start":0},{"end":1200,"frontType":1,"start":814}],"surface":2,"turn":1},"11102":{"corners":[{"length":150,"start":300},{"length":150,"start":500},{"length":150,"start":1100},{"length":164,"start":1250}],"course":1,"courseSetStatus":[3],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1081000,"laneMax":12000,"raceTrackId":10101,"slopes":[],"straights":[{"end":301,"frontType":1,"start":0},{"end":1100.23,"frontType":2,"start":600},{"end":1800,"frontType":1,"start":1414}],"surface":2,"turn":1},"11103":{"corners":[{"length":150,"start":500},{"length":150,"start":650},{"length":150,"start":1300},{"length":164,"start":1450}],"course":1,"courseSetStatus":[2],"distance":2000,"distanceType":3,"finishTimeMax":1290000,"finishTimeMin":1219000,"laneMax":12000,"raceTrackId":10101,"slopes":[],"straights":[{"end":500,"frontType":1,"start":0},{"end":1300,"frontType":2,"start":800},{"end":2000,"frontType":1,"start":1614}],"surface":2,"turn":1},"11203":{"corners":[{"length":400,"start":800},{"length":400,"start":1200}],"course":1,"courseSetStatus":[3],"distance":2400,"distanceType":3,"finishTimeMax":1490000,"finishTimeMin":1416000,"laneMax":12000,"raceTrackId":10201,"slopes":[{"length":600,"slope":20000,"start":400},{"length":383,"slope":-20000,"start":1017},{"length":217,"slope":-15000,"start":1400}],"straights":[{"end":798,"frontType":2,"start":0},{"end":2399,"frontType":1,"start":1600}],"surface":1,"turn":1},"11301":{"corners":[{"length":100,"start":300},{"length":100,"start":400},{"length":100,"start":900},{"length":100,"start":1000}],"course":1,"courseSetStatus":[5],"distance":1400,"distanceType":1,"finishTimeMax":940000,"finishTimeMin":870000,"laneMax":13500,"raceTrackId":10103,"slopes":[],"straights":[{"end":300,"frontType":1,"start":0},{"end":900,"frontType":2,"start":500},{"end":1400,"frontType":1,"start":1100}],"surface":2,"turn":2},"11302":{"corners":[{"length":100,"start":500},{"length":100,"start":600},{"length":100,"start":1100},{"length":100,"start":1200}],"course":1,"courseSetStatus":[5],"distance":1600,"distanceType":2,"finishTimeMax":1080000,"finishTimeMin":980000,"laneMax":13500,"raceTrackId":10103,"slopes":[],"straights":[{"end":500,"frontType":1,"start":100},{"end":1100,"frontType":2,"start":700},{"end":1600,"frontType":1,"start":1300}],"surface":2,"turn":2},"11303":{"corners":[{"length":100,"start":400},{"length":100,"start":500},{"length":100,"start":1000},{"length":100,"start":1100},{"length":100,"start":1600},{"length":100,"start":1700}],"course":1,"courseSetStatus":[2,5],"distance":2100,"distanceType":3,"finishTimeMax":1400000,"finishTimeMin":1310000,"laneMax":13500,"raceTrackId":10103,"slopes":[],"straights":[{"end":400,"frontType":2,"start":0},{"end":1000,"frontType":1,"start":600},{"end":1600,"frontType":2,"start":1200},{"end":2100,"frontType":1,"start":1800}],"surface":2,"turn":2},"11401":{"corners":[{"length":170,"start":370},{"length":152,"start":540}],"course":1,"courseSetStatus":[1],"distance":1000,"distanceType":1,"finishTimeMax":630000,"finishTimeMin":580000,"laneMax":13500,"raceTrackId":10104,"slopes":[],"straights":[{"end":370,"frontType":2,"start":0},{"end":1000,"frontType":1,"start":692}],"surface":2,"turn":2},"11402":{"corners":[{"length":180,"start":260},{"length":160,"start":440},{"length":170,"start":970},{"length":152,"start":1140}],"course":1,"courseSetStatus":[],"distance":1600,"distanceType":2,"finishTimeMax":1080000,"finishTimeMin":960000,"laneMax":13500,"raceTrackId":10104,"slopes":[],"straights":[{"end":260,"frontType":1,"start":0},{"end":970,"frontType":2,"start":600},{"end":1600,"frontType":1,"start":1292}],"surface":2,"turn":2},"11403":{"corners":[{"length":180,"start":460},{"length":160,"start":640},{"length":170,"start":1170},{"length":152,"start":1340}],"course":1,"courseSetStatus":[],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1080000,"laneMax":13500,"raceTrackId":10104,"slopes":[],"straights":[{"end":460,"frontType":1,"start":90},{"end":1170,"frontType":2,"start":800},{"end":1800,"frontType":1,"start":1492}],"surface":2,"turn":2},"11404":{"corners":[{"length":170,"start":370},{"length":150,"start":540},{"length":180,"start":1060},{"length":160,"start":1240},{"length":170,"start":1770},{"length":152,"start":1940}],"course":1,"courseSetStatus":[2],"distance":2400,"distanceType":3,"finishTimeMax":1560000,"finishTimeMin":1500000,"laneMax":13500,"raceTrackId":10104,"slopes":[],"straights":[{"end":370,"frontType":2,"start":0},{"end":1060,"frontType":1,"start":690},{"end":1770,"frontType":2,"start":1400},{"end":2400,"frontType":1,"start":2092}],"surface":2,"turn":2},"11501":{"corners":[{"length":200,"start":500},{"length":200,"start":700}],"course":1,"courseSetStatus":[2],"distance":1200,"distanceType":1,"finishTimeMax":770000,"finishTimeMin":690000,"laneMax":13500,"raceTrackId":10105,"slopes":[{"length":375,"slope":10000,"start":100},{"length":450,"slope":-15000,"start":475},{"length":175,"slope":10000,"start":975}],"straights":[{"end":500,"frontType":2,"start":100},{"end":1200,"frontType":1,"start":900}],"surface":2,"turn":2},"11502":{"corners":[{"length":200,"start":900},{"length":200,"start":1100}],"course":1,"courseSetStatus":[2,5],"distance":1600,"distanceType":2,"finishTimeMax":1080000,"finishTimeMin":930000,"laneMax":13500,"raceTrackId":10105,"slopes":[{"length":375,"slope":10000,"start":500},{"length":450,"slope":-15000,"start":875},{"length":175,"slope":10000,"start":1375}],"straights":[{"end":900,"frontType":2,"start":500},{"end":1600,"frontType":1,"start":1300}],"surface":2,"turn":2},"11503":{"corners":[{"length":200,"start":300},{"length":200,"start":500},{"length":200,"start":1100},{"length":200,"start":1300}],"course":1,"courseSetStatus":[2,5],"distance":1800,"distanceType":2,"finishTimeMax":1180000,"finishTimeMin":1100000,"laneMax":13500,"raceTrackId":10105,"slopes":[{"length":150,"slope":10000,"start":0},{"length":450,"slope":-15000,"start":700},{"length":175,"slope":10000,"start":1575}],"straights":[{"end":300,"frontType":1,"start":0},{"end":1100,"frontType":2,"start":700},{"end":1800,"frontType":1,"start":1500}],"surface":2,"turn":2},"11504":{"corners":[{"length":200,"start":500},{"length":200,"start":700},{"length":200,"start":1300},{"length":200,"start":1500}],"course":1,"courseSetStatus":[2],"distance":2000,"distanceType":3,"finishTimeMax":1290000,"finishTimeMin":1210000,"laneMax":13500,"raceTrackId":10105,"slopes":[{"length":175,"slope":10000,"start":175},{"length":375,"slope":10000,"start":900},{"length":450,"slope":-15000,"start":1275},{"length":175,"slope":10000,"start":1775}],"straights":[{"end":500,"frontType":1,"start":100},{"end":1300,"frontType":2,"start":900},{"end":2000,"frontType":1,"start":1700}],"surface":2,"turn":2},"11612":{"corners":[{"length":200,"start":500},{"length":200,"start":700},{"length":200,"start":1300},{"length":200,"start":1500}],"course":1,"courseSetStatus":[2],"distance":2000,"distanceType":3,"finishTimeMax":1290000,"finishTimeMin":1210000,"laneMax":13500,"raceTrackId":10202,"slopes":[{"length":175,"slope":10000,"start":175},{"length":375,"slope":10000,"start":900},{"length":450,"slope":-15000,"start":1275},{"length":175,"slope":10000,"start":1775}],"straights":[{"end":500,"frontType":1,"start":100},{"end":1300,"frontType":2,"start":900},{"end":2000,"frontType":1,"start":1700}],"surface":1,"turn":2},"11613":{"corners":[{"length":150,"start":400},{"length":150,"start":550}],"course":1,"courseSetStatus":[1,3],"distance":1000,"distanceType":1,"finishTimeMax":560000,"finishTimeMin":550000,"laneMax":13500,"raceTrackId":10202,"slopes":[],"straights":[{"end":400,"frontType":2,"start":0},{"end":1000,"frontType":1,"start":700}],"surface":1,"turn":2},"11614":{"corners":[{"length":150,"start":300},{"length":150,"start":450},{"length":150,"start":1000},{"length":150,"start":1150}],"course":1,"courseSetStatus":[5],"distance":1600,"distanceType":2,"finishTimeMax":960000,"finishTimeMin":920000,"laneMax":13500,"raceTrackId":10202,"slopes":[],"straights":[{"end":300,"frontType":1,"start":0},{"end":1000,"frontType":2,"start":600},{"end":1600,"frontType":1,"start":1300}],"surface":1,"turn":2},"11615":{"corners":[{"length":200,"start":100},{"length":150,"start":700},{"length":150,"start":850},{"length":150,"start":1400},{"length":150,"start":1550}],"course":1,"courseSetStatus":[2,5],"distance":2000,"distanceType":3,"finishTimeMax":1220000,"finishTimeMin":1180000,"laneMax":12000,"raceTrackId":10202,"slopes":[{"length":150,"slope":-20000,"start":0}],"straights":[{"end":700,"frontType":1,"start":300},{"end":1400,"frontType":2,"start":1000},{"end":2000,"frontType":1,"start":1700}],"surface":1,"turn":2},"11616":{"corners":[{"length":500,"start":200},{"length":150,"start":1100},{"length":150,"start":1250},{"length":150,"start":1800},{"length":150,"start":1950}],"course":1,"courseSetStatus":[2,4],"distance":2400,"distanceType":3,"finishTimeMax":1460000,"finishTimeMin":1430000,"laneMax":13500,"raceTrackId":10202,"slopes":[{"length":200,"slope":-20000,"start":350}],"straights":[{"end":1100,"frontType":1,"start":700},{"end":1800,"frontType":2,"start":1400},{"end":2400,"frontType":1,"start":2100}],"surface":1,"turn":2},"11617":{"corners":[{"length":195,"start":500},{"length":195,"start":695}],"course":1,"courseSetStatus":[1,3],"distance":1200,"distanceType":1,"finishTimeMax":700000,"finishTimeMin":680000,"laneMax":13500,"raceTrackId":10202,"slopes":[],"straights":[{"end":500,"frontType":2,"start":90},{"end":1200,"frontType":1,"start":890}],"surface":2,"turn":2},"11618":{"corners":[{"length":195,"start":700},{"length":195,"start":895}],"course":1,"courseSetStatus":[1],"distance":1400,"distanceType":1,"finishTimeMax":830000,"finishTimeMin":810000,"laneMax":13500,"raceTrackId":10202,"slopes":[],"straights":[{"end":700,"frontType":2,"start":290},{"end":1400,"frontType":1,"start":1090}],"surface":2,"turn":2},"11619":{"corners":[{"length":195,"start":150},{"length":195,"start":345},{"length":195,"start":950},{"length":195,"start":1145}],"course":1,"courseSetStatus":[3,5],"distance":1600,"distanceType":2,"finishTimeMax":970000,"finishTimeMin":960000,"laneMax":13500,"raceTrackId":10202,"slopes":[],"straights":[{"end":150,"frontType":1,"start":0},{"end":950,"frontType":2,"start":540},{"end":1650,"frontType":1,"start":1340}],"surface":2,"turn":2},"11620":{"corners":[{"length":195,"start":300},{"length":195,"start":495},{"length":195,"start":1100},{"length":195,"start":1295}],"course":1,"courseSetStatus":[3],"distance":1800,"distanceType":2,"finishTimeMax":1110000,"finishTimeMin":1080000,"laneMax":13500,"raceTrackId":10202,"slopes":[],"straights":[{"end":300,"frontType":1,"start":0},{"end":1100,"frontType":2,"start":690},{"end":1800,"frontType":1,"start":1490}],"surface":2,"turn":2},"11621":{"corners":[{"length":195,"start":500},{"length":195,"start":695},{"length":195,"start":1300},{"length":195,"start":1495}],"course":1,"courseSetStatus":[3,5],"distance":2000,"distanceType":3,"finishTimeMax":1230000,"finishTimeMin":1200000,"laneMax":13500,"raceTrackId":10202,"slopes":[],"straights":[{"end":500,"frontType":1,"start":90},{"end":1300,"frontType":2,"start":890},{"end":2000,"frontType":1,"start":1690}],"surface":2,"turn":2},"11701":{"corners":[{"length":185,"start":381},{"length":185,"start":566}],"course":1,"courseSetStatus":[1,3],"distance":1000,"distanceType":1,"finishTimeMax":570000,"finishTimeMin":550000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":381,"frontType":2,"start":31},{"end":1000,"frontType":1,"start":751}],"surface":1,"turn":2},"11702":{"corners":[{"length":185,"start":261},{"length":185,"start":446},{"length":185,"start":981},{"length":185,"start":1166}],"course":1,"courseSetStatus":[5],"distance":1600,"distanceType":2,"finishTimeMax":950000,"finishTimeMin":930000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":261,"frontType":1,"start":0},{"end":981,"frontType":2,"start":631},{"end":1600,"frontType":1,"start":1351}],"surface":1,"turn":2},"11703":{"corners":[{"length":185,"start":141},{"length":185,"start":326},{"length":185,"start":861},{"length":185,"start":1046},{"length":185,"start":1581},{"length":185,"start":1766}],"course":1,"courseSetStatus":[3,5],"distance":2200,"distanceType":3,"finishTimeMax":1350000,"finishTimeMin":1340000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":141,"frontType":2,"start":0},{"end":861,"frontType":1,"start":511},{"end":1581,"frontType":2,"start":1231},{"end":2200,"frontType":1,"start":1951}],"surface":1,"turn":2},"11704":{"corners":[{"length":185,"start":341},{"length":185,"start":526},{"length":185,"start":1061},{"length":185,"start":1246},{"length":185,"start":1781},{"length":185,"start":1966}],"course":1,"courseSetStatus":[2,4],"distance":2400,"distanceType":3,"finishTimeMax":1470000,"finishTimeMin":1460000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":341,"frontType":2,"start":0},{"end":1061,"frontType":1,"start":711},{"end":1781,"frontType":2,"start":1431},{"end":2400,"frontType":1,"start":2151}],"surface":1,"turn":2},"11705":{"corners":[{"length":210,"start":500},{"length":210,"start":710}],"course":1,"courseSetStatus":[1,3],"distance":1200,"distanceType":1,"finishTimeMax":700000,"finishTimeMin":690000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":500,"frontType":2,"start":120},{"end":1200,"frontType":1,"start":920}],"surface":2,"turn":2},"11706":{"corners":[{"length":210,"start":700},{"length":210,"start":910}],"course":1,"courseSetStatus":[1],"distance":1400,"distanceType":1,"finishTimeMax":830000,"finishTimeMin":810000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":700,"frontType":2,"start":320},{"end":1400,"frontType":1,"start":1120}],"surface":2,"turn":2},"11707":{"corners":[{"length":210,"start":160},{"length":210,"start":370},{"length":210,"start":960},{"length":210,"start":1170}],"course":1,"courseSetStatus":[3,5],"distance":1600,"distanceType":2,"finishTimeMax":960000,"finishTimeMin":950000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":160,"frontType":1,"start":0},{"end":960,"frontType":2,"start":580},{"end":1660,"frontType":1,"start":1380}],"surface":2,"turn":2},"11708":{"corners":[{"length":210,"start":300},{"length":210,"start":510},{"length":210,"start":1100},{"length":210,"start":1310}],"course":1,"courseSetStatus":[3],"distance":1800,"distanceType":2,"finishTimeMax":1110000,"finishTimeMin":1080000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":300,"frontType":1,"start":0},{"end":1100,"frontType":2,"start":720},{"end":1800,"frontType":1,"start":1520}],"surface":2,"turn":2},"11709":{"corners":[{"length":210,"start":500},{"length":210,"start":710},{"length":210,"start":1300},{"length":210,"start":1510}],"course":1,"courseSetStatus":[3,5],"distance":2000,"distanceType":3,"finishTimeMax":1220000,"finishTimeMin":1200000,"laneMax":13500,"raceTrackId":10203,"slopes":[],"straights":[{"end":500,"frontType":1,"start":120},{"end":1300,"frontType":2,"start":920},{"end":2000,"frontType":1,"start":1720}],"surface":2,"turn":2}};
  var SKILL_DATA = {"10071":{"alternatives":[{"baseDuration":60000,"condition":"distance_rate>=50&distance_rate<=60&order_rate>50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"10081":{"alternatives":[{"baseDuration":50000,"condition":"order>=3&order_rate<=50&remain_distance<=200&bashin_diff_infront<=1@order>=3&order_rate<=50&remain_distance<=200&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"10091":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order==1&bashin_diff_behind<=1@distance_rate>=50&order==2&is_overtake==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":3,"tags":[401,403],"wisdomCheck":0},"10111":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&change_order_onetime<0&order>=3","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"10141":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&hp_per>=30&order<=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":3,"tags":[401,403],"wisdomCheck":0},"10181":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner!=0&order>=3&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"10241":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&blocked_side_continuetime>=2&order<=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":3,"tags":[401,403],"wisdomCheck":0},"10271":{"alternatives":[{"baseDuration":40000,"condition":"phase>=2&corner!=0&order_rate>=65&order_rate<=70","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":3,"tags":[403],"wisdomCheck":0},"10321":{"alternatives":[{"baseDuration":40000,"condition":"distance_rate>=50&corner!=0&order>=3&order_rate<=40","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401,402],"wisdomCheck":0},"10351":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&order<=5","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&blocked_side_continuetime>=2"}],"rarity":3,"tags":[401],"wisdomCheck":0},"10411":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order<=3&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"10451":{"alternatives":[{"baseDuration":0,"condition":"phase_random==1&order>=2&order_rate<=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":3,"tags":[402],"wisdomCheck":0},"10521":{"alternatives":[{"baseDuration":0,"condition":"is_finalcorner==1&corner!=0&order_rate>50&near_count>=1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":3,"tags":[402],"wisdomCheck":0},"10561":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&order>=3&blocked_front==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":3,"tags":[401,403],"wisdomCheck":0},"10601":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&order==3&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"10611":{"alternatives":[{"baseDuration":50000,"condition":"temptation_count==0&remain_distance<=201&remain_distance>=199&order>=4&order_rate<=70","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"10621":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&phase==1&order>=3&order_rate<=70","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":3,"tags":[401,402],"wisdomCheck":0},"10661":{"alternatives":[{"baseDuration":130000,"condition":"distance_rate>=34&distance_rate<=36&order==1&bashin_diff_behind>=1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":5000000,"condition":"phase==3&is_activate_other_skill_detail==1","durationScaling":1,"effects":[{"modifier":-500,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":3,"tags":[401],"wisdomCheck":0},"100011":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&order>=1&order_rate<=50&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":22},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"100021":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order==1&bashin_diff_behind>=1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100031":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order<=3&bashin_diff_infront<=1&is_overtake==1"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100041":{"alternatives":[{"baseDuration":40000,"condition":"is_finalcorner==1&order<=5&order_rate<=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"100051":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=300","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order_rate<=40&behind_near_lane_time_set1>=1"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100061":{"alternatives":[{"baseDuration":50000,"condition":"order>=2&order<=5&order_rate<=50&remain_distance<=201&remain_distance>=199","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100071":{"alternatives":[{"baseDuration":60000,"condition":"distance_rate>=50&distance_rate<=60&order_rate>50","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100081":{"alternatives":[{"baseDuration":50000,"condition":"order>=3&order_rate<=50&remain_distance<=200&bashin_diff_infront<=1@order>=3&order_rate<=50&remain_distance<=200&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100091":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order==1&bashin_diff_behind<=1@distance_rate>=50&order==2&is_overtake==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":4,"tags":[401,403],"wisdomCheck":0},"100101":{"alternatives":[{"baseDuration":40000,"condition":"is_finalcorner_laterhalf==1&corner!=0&order>=3&order_rate<=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"100111":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&change_order_onetime<0&order>=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100121":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_behind_in==1&change_order_onetime<0&order_rate>=40"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100131":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner!=0&distance_diff_rate<=30&distance_type==4&lastspurt==2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"is_finalcorner==1&corner!=0&distance_diff_rate<=30","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100141":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&hp_per>=30&order<=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":4,"tags":[401,403],"wisdomCheck":0},"100151":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&bashin_diff_behind<=1&order<=4@is_finalcorner==1&bashin_diff_infront<=1&order<=4","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100161":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&order>=2&order_rate<=75&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"phase==1&blocked_side_continuetime>=2"},{"baseDuration":50000,"condition":"is_finalcorner==1&order>=2&order_rate<=75&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100171":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&change_order_up_end_after>=3&corner==0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[406],"wisdomCheck":0},"100181":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner!=0&order>=3&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100191":{"alternatives":[{"baseDuration":50000,"condition":"change_order_up_end_after>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100201":{"alternatives":[{"baseDuration":40000,"condition":"phase>=2&corner!=0&order==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"100211":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&corner==0&order_rate>=70&order_rate<=75&is_overtake==1@distance_rate>=50&corner==0&order_rate<=30&order_rate>=20","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100221":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order>=2&order_rate<=40&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100231":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&is_finalcorner==1&order<=4&temptation_count==0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"phase>=2&is_finalcorner==1&order<=4","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100241":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&blocked_side_continuetime>=2&order<=3","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":4,"tags":[401,403],"wisdomCheck":0},"100251":{"alternatives":[{"baseDuration":60000,"condition":"distance_rate>=50&order_rate>=40&order_rate<=70","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":-500,"scaling":1,"target":9,"type":21}],"precondition":""}],"rarity":5,"tags":[401,406],"wisdomCheck":0},"100261":{"alternatives":[{"baseDuration":50000,"condition":"is_badstart==0&order<=3&is_finalcorner==1&corner==0&order_rate_in20_continue==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"is_badstart==0&order<=3&is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100271":{"alternatives":[{"baseDuration":40000,"condition":"phase>=2&corner!=0&order_rate>=65&order_rate<=70","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":4,"tags":[403],"wisdomCheck":0},"100281":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=45&distance_rate<=60&order>=3&order_rate<=50&hp_per<=70","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100291":{"alternatives":[{"baseDuration":50000,"condition":"distance_diff_top<=5&remain_distance<=300&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100301":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order<=4&change_order_onetime<0"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100311":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=299&remain_distance>=295&order<=2&slope==0@remain_distance<=299&remain_distance>=295&order<=2&slope==2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"remain_distance<=305&remain_distance>=300&slope==1"},{"baseDuration":50000,"condition":"remain_distance<=299&remain_distance>=295&order<=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100321":{"alternatives":[{"baseDuration":40000,"condition":"distance_rate>=50&corner!=0&order>=3&order_rate<=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401,402],"wisdomCheck":0},"100331":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&distance_diff_top>=5&order_rate<80","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&distance_diff_top>=5&order_rate>=80","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100341":{"alternatives":[{"baseDuration":50000,"condition":"compete_fight_count>0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"distance_rate>=50&order_rate_out40_continue==1"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100351":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&order<=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&blocked_side_continuetime>=2"}],"rarity":4,"tags":[401],"wisdomCheck":0},"100361":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":"is_finalcorner==1&order_rate>=40&order_rate<=75&lane_type==0"}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100371":{"alternatives":[{"baseDuration":50000,"condition":"temptation_count==0&order>=3&is_finalcorner==1&corner==0&order_rate_in80_continue==1&order_rate_out40_continue==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"temptation_count==0&order>=3&is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100381":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&distance_rate<=65&order>=2&order_rate<=40&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100391":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100401":{"alternatives":[{"baseDuration":60000,"condition":"distance_rate>=50&order_rate>=40&order_rate<=70&is_overtake==1","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"100411":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order<=3&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100421":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=201&remain_distance>=199&distance_diff_top<=5&order>=2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"remain_distance<=201&remain_distance>=199&distance_diff_top<=10&order>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100431":{"alternatives":[{"baseDuration":50000,"condition":"compete_fight_count>0&ground_type==2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":50000,"condition":"compete_fight_count>0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100441":{"alternatives":[{"baseDuration":60000,"condition":"remain_distance<=300","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"order_rate_out50_continue==1&temptation_count==0&is_finalcorner==1"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100451":{"alternatives":[{"baseDuration":0,"condition":"phase_random==1&order>=2&order_rate<=40","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":4,"tags":[402],"wisdomCheck":0},"100461":{"alternatives":[{"baseDuration":50000,"condition":"phase==1&corner==0&order<=2&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100471":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&remain_distance<=401&remain_distance>=399&order_rate<=40&grade==100&popularity<=3","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"phase>=2&remain_distance<=401&remain_distance>=399&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100481":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&order_rate<=40&overtake_target_time>=1@is_finalcorner==1&corner==0&order_rate<=40&is_overtake==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100491":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=400&order_rate>=30&order_rate<=50&popularity>=4","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_overtake==1"},{"baseDuration":50000,"condition":"remain_distance<=400&order_rate>=30&order_rate<=50&popularity<4","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_overtake==1"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100501":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&order_rate>=40&order_rate<=75&is_overtake==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100511":{"alternatives":[{"baseDuration":40000,"condition":"phase>=2&is_finalcorner_laterhalf==1&order>=3&order_rate<=40@phase>=2&is_finalcorner==1&corner==0&order>=3&order_rate<=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":"phase==1&blocked_side_continuetime>=2&corner!=0"}],"rarity":5,"tags":[403],"wisdomCheck":0},"100521":{"alternatives":[{"baseDuration":0,"condition":"is_finalcorner==1&corner!=0&order_rate>50&near_count>=1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":4,"tags":[402],"wisdomCheck":0},"100531":{"alternatives":[{"baseDuration":20000,"condition":"phase>=2&order_rate>=50&is_finalcorner==1&bashin_diff_infront<=1","durationScaling":4,"effects":[{"modifier":1000,"scaling":1,"target":1,"type":31},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"100561":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&order>=3&blocked_front==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":4,"tags":[401,403],"wisdomCheck":0},"100571":{"alternatives":[{"baseDuration":60000,"condition":"distance_type==3&phase_laterhalf_random==1&order_rate>50@distance_type==4&phase_laterhalf_random==1&order_rate>50","durationScaling":1,"effects":[{"modifier":2500,"scaling":19,"target":1,"type":27}],"precondition":""},{"baseDuration":60000,"condition":"distance_type==1&phase_laterhalf_random==1&order_rate>50@distance_type==2&phase_laterhalf_random==1&order_rate>50","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100581":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100591":{"alternatives":[{"baseDuration":40000,"condition":"phase>=2&corner!=0&is_finalcorner==0&temptation_count==0&order_rate>=50&order_rate<=70@phase==1&corner!=0&is_finalcorner==1&temptation_count==0&order_rate>=50&order_rate<=70","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"100601":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&order==3&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100611":{"alternatives":[{"baseDuration":50000,"condition":"temptation_count==0&remain_distance<=201&remain_distance>=199&order>=4&order_rate<=70","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100621":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&phase==1&order>=3&order_rate<=70","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":4,"tags":[401,402],"wisdomCheck":0},"100641":{"alternatives":[{"baseDuration":60000,"condition":"distance_rate>=50&order_rate_in20_continue==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,402],"wisdomCheck":0},"100651":{"alternatives":[{"baseDuration":60000,"condition":"distance_type==1&phase_laterhalf_random==1&order_rate<=50@distance_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"distance_type==3&phase_laterhalf_random==1&order_rate<=50@distance_type==4&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100661":{"alternatives":[{"baseDuration":130000,"condition":"distance_rate>=34&distance_rate<=36&order==1&bashin_diff_behind>=1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":5000000,"condition":"phase==3&is_activate_other_skill_detail==1","durationScaling":1,"effects":[{"modifier":-500,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":4,"tags":[401],"wisdomCheck":0},"100671":{"alternatives":[{"baseDuration":50000,"condition":"is_last_straight_onetime==1&order>=2&order<=5&distance_diff_top<=5","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"is_last_straight_onetime==1&order>=2&order<=5&distance_diff_top>5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100681":{"alternatives":[{"baseDuration":50000,"condition":"phase==2&straight_front_type==2&order<=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":50000,"condition":"distance_rate>=50&corner==3&order<=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100691":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=300&order_rate<=40&bashin_diff_infront<=1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100711":{"alternatives":[{"baseDuration":40000,"condition":"is_finalcorner==1&corner==0&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27},{"modifier":-100,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100721":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=300&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&change_order_onetime<0"}],"rarity":5,"tags":[401],"wisdomCheck":0},"100741":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order_rate>=40&order_rate<=80","durationScaling":3,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"100781":{"alternatives":[{"baseDuration":80000,"condition":"is_finalcorner_laterhalf==1&distance_diff_rate<=50&order==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=50&order_rate_out20_continue==1"},{"baseDuration":80000,"condition":"is_finalcorner_laterhalf==1&distance_diff_rate<=50","durationScaling":1,"effects":[{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=50&order_rate_out20_continue==1"}],"rarity":5,"tags":[403],"wisdomCheck":0},"100871":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=400&order<=2&overtake_target_time>=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100981":{"alternatives":[{"baseDuration":50000,"condition":"phase_laterhalf_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":14,"target":1,"type":27},{"modifier":500,"scaling":14,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"100991":{"alternatives":[{"baseDuration":40000,"condition":"is_lastspurt==1&order_rate<=40&order_rate>=30&ground_type==2&lastspurt==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":"phase==1&blocked_side_continuetime>=2&corner!=0"},{"baseDuration":40000,"condition":"is_lastspurt==1&order_rate<=40&order_rate>=30&ground_type==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":"phase==1&blocked_side_continuetime>=2&corner!=0"}],"rarity":5,"tags":[403,502],"wisdomCheck":0},"101001":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance>=299&remain_distance<=301&order_rate>=20&order_rate<=40&distance_diff_top<=5&ground_type==2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":2500,"scaling":1,"target":1,"type":22}],"precondition":""},{"baseDuration":50000,"condition":"remain_distance>=299&remain_distance<=301&order_rate>=20&order_rate<=40","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110011":{"alternatives":[{"baseDuration":0,"condition":"phase==1&order>=2&order_rate<=70&activate_count_middle>=2","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":5,"tags":[402],"wisdomCheck":0},"110031":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_overtake==1&order<=5&order_rate<=50&overtake_target_no_order_up_time>=2"}],"rarity":5,"tags":[401],"wisdomCheck":0},"110041":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&activate_count_heal>=1&order<=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110051":{"alternatives":[{"baseDuration":40000,"condition":"is_finalcorner==1&change_order_onetime<0&order_rate<=40","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110061":{"alternatives":[{"baseDuration":50000,"condition":"activate_count_heal>=3&distance_rate>=50","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31},{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":5,"tags":[401,402,403],"wisdomCheck":0},"110071":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":20000,"scaling":1,"target":1,"type":37}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110081":{"alternatives":[{"baseDuration":50000,"condition":"slope==0@slope==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":"phase>=1&slope==2&order_rate>=50&order_rate<=80&track_id==10006"},{"baseDuration":40000,"condition":"slope==0@slope==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=1&slope==2&order_rate>=50&order_rate<=80"}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110091":{"alternatives":[{"baseDuration":60000,"condition":"distance_rate>=50&corner==0&order==1&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":60000,"condition":"distance_rate>=50&corner==0&order<=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110101":{"alternatives":[{"baseDuration":50000,"condition":"distance_diff_top<=5&order>=2&order_rate<=40&remain_distance<=201&remain_distance>=199","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""},{"baseDuration":50000,"condition":"order>=2&order_rate<=40&remain_distance<=201&remain_distance>=199","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110111":{"alternatives":[{"baseDuration":0,"condition":"phase==1&change_order_onetime>0&order_rate>=40","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":5,"tags":[402],"wisdomCheck":0},"110131":{"alternatives":[{"baseDuration":60000,"condition":"phase>=2&is_finalcorner==1&order<=4&overtake_target_time>=1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110141":{"alternatives":[{"baseDuration":40000,"condition":"is_finalcorner==1&corner!=0&is_overtake==1&order>=4&order_rate<=75","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"110151":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=401&remain_distance>=399&order_rate<=40&activate_count_all>=7","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":50000,"condition":"remain_distance<=401&remain_distance>=399&order_rate<=40&activate_count_all<=6","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110161":{"alternatives":[{"baseDuration":50000,"condition":"distance_type==4&phase>=2&is_finalcorner_laterhalf==1&order_rate<=40","durationScaling":1,"effects":[{"modifier":5500,"scaling":1,"target":1,"type":27}],"precondition":"phase==1&blocked_side_continuetime>=2"},{"baseDuration":50000,"condition":"phase>=2&is_finalcorner_laterhalf==1&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110171":{"alternatives":[{"baseDuration":60000,"condition":"is_finalcorner==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order_rate<=50&overtake_target_time>=2"}],"rarity":5,"tags":[401],"wisdomCheck":0},"110181":{"alternatives":[{"baseDuration":50000,"condition":"phase==1&order>=3&order_rate<=50&is_overtake==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110191":{"alternatives":[{"baseDuration":50000,"condition":"near_count>=3&phase==1&corner!=0&order_rate>=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110201":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&corner==0&order<=2&straight_front_type==2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":50000,"condition":"phase>=2&corner==0&order<=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110211":{"alternatives":[{"baseDuration":60000,"condition":"activate_count_middle>=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":250,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110221":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance>=401&phase>=2&is_finalcorner==1&order_rate>=20&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":50000,"condition":"phase>=2&is_finalcorner==1&order_rate>=20&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110231":{"alternatives":[{"baseDuration":50000,"condition":"order_rate_in50_continue==1&phase==1&distance_rate>=50&order>=2&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110241":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&order_rate<=40&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":40000,"condition":"is_finalcorner==1&order_rate>=50&order_rate<=80&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110261":{"alternatives":[{"baseDuration":50000,"condition":"order<=4&phase==1&corner!=0&bashin_diff_behind<=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":5,"tags":[401,402],"wisdomCheck":0},"110271":{"alternatives":[{"baseDuration":40000,"condition":"distance_rate>=60&slope==2&phase==1&order>=2&distance_diff_top<=10&distance_type==3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":40000,"condition":"distance_rate>=60&slope==2&phase==1&order>=2&distance_diff_top<=10&distance_type!=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110301":{"alternatives":[{"baseDuration":50000,"condition":"phase==1&order>=2&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":-50,"scaling":1,"target":9,"type":9},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,402,406],"wisdomCheck":0},"110311":{"alternatives":[{"baseDuration":60000,"condition":"phase_firsthalf_random==1&order_rate<=30","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":5,"tags":[401,402],"wisdomCheck":0},"110341":{"alternatives":[{"baseDuration":50000,"condition":"is_last_straight_onetime==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":11,"target":1,"type":27}],"precondition":"phase>=2&corner!=0&order_rate>=60&is_overtake==1"}],"rarity":5,"tags":[401],"wisdomCheck":0},"110351":{"alternatives":[{"baseDuration":60000,"condition":"is_lastspurt==1&is_finalcorner==1&corner==0&order_rate>=40","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110371":{"alternatives":[{"baseDuration":60000,"condition":"change_order_up_finalcorner_after>=2&is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110381":{"alternatives":[{"baseDuration":50000,"condition":"remain_distance<=350&order_rate<=40&order_rate>=20&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110401":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner!=0&order_rate>=30&order_rate<=70&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110451":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&order<=4&bashin_diff_infront<=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[401,403],"wisdomCheck":0},"110461":{"alternatives":[{"baseDuration":60000,"condition":"distance_rate>=40&distance_rate<=50&distance_diff_rate<=10&ground_type==2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""},{"baseDuration":60000,"condition":"distance_rate>=40&distance_rate<=50&distance_diff_rate<=10","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401,402],"wisdomCheck":0},"110501":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&is_finalcorner_laterhalf==1&order_rate<=75&order_rate>=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110521":{"alternatives":[{"baseDuration":50000,"condition":"is_finalcorner==1&corner!=0&distance_diff_top>=7","durationScaling":2,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110561":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order_rate>=40&overtake_target_time>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110581":{"alternatives":[{"baseDuration":50000,"condition":"is_last_straight_onetime==1&order_rate<=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":-500,"scaling":1,"target":9,"type":21},{"modifier":-500,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":5,"tags":[401,406],"wisdomCheck":0},"110591":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=60&slope==2&phase==1&order_rate>=40&order_rate<=80&remain_distance>=500","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"110601":{"alternatives":[{"baseDuration":60000,"condition":"is_finalcorner==1&corner==0&order_rate>=40&order_rate<=70&popularity>=4","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&change_order_onetime<0"},{"baseDuration":50000,"condition":"is_finalcorner==1&corner==0&order_rate>=40&order_rate<=70&popularity<4","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&change_order_onetime<0"}],"rarity":5,"tags":[401],"wisdomCheck":0},"110611":{"alternatives":[{"baseDuration":40000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=50&order_rate_out70_continue==1&temptation_count==0"}],"rarity":5,"tags":[403],"wisdomCheck":0},"110671":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=40&distance_rate<=50&order_rate>=40&order_rate<=80","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":5,"tags":[401,402],"wisdomCheck":0},"110681":{"alternatives":[{"baseDuration":40000,"condition":"phase>=2&corner!=0&remain_distance>=600&order<=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":22},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":5,"tags":[403],"wisdomCheck":0},"120011":{"alternatives":[{"baseDuration":50000,"condition":"phase>=2&is_finalcorner==1&corner!=0&is_activate_any_skill==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"track_id==10005"},{"baseDuration":50000,"condition":"phase>=2&is_finalcorner==1&corner!=0&is_activate_any_skill==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"120131":{"alternatives":[{"baseDuration":50000,"condition":"distance_rate>=50&order_rate<=40","durationScaling":3,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"200011":{"alternatives":[{"baseDuration":-1,"condition":"rotation==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,608],"wisdomCheck":0},"200012":{"alternatives":[{"baseDuration":-1,"condition":"rotation==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,608],"wisdomCheck":0},"200013":{"alternatives":[{"baseDuration":-1,"condition":"rotation==1","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200014":{"alternatives":[{"baseDuration":-1,"condition":"rotation==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1},{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":2,"tags":[401,403,608],"wisdomCheck":0},"200021":{"alternatives":[{"baseDuration":-1,"condition":"rotation==2","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,608],"wisdomCheck":0},"200022":{"alternatives":[{"baseDuration":-1,"condition":"rotation==2","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,608],"wisdomCheck":0},"200023":{"alternatives":[{"baseDuration":-1,"condition":"rotation==2","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200031":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10006","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200032":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10006","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200033":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10006","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200041":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10005","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200042":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10005","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200043":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10005","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200051":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10009","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200052":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10009","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200053":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10009","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200061":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10008","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200062":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10008","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200063":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10008","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200064":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10008","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2},{"modifier":600000,"scaling":1,"target":1,"type":5},{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":2,"tags":[401,402,405,604],"wisdomCheck":0},"200071":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10007","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200072":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10007","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200073":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10007","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200081":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10001","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200082":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10001","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200083":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10001","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200091":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10002","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200092":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10002","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200093":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10002","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200101":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10004","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200102":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10004","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200103":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10004","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200111":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10003","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200112":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10003","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200113":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10003","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200121":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10010","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200122":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10010","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200123":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10010","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200131":{"alternatives":[{"baseDuration":-1,"condition":"is_basis_distance==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,607],"wisdomCheck":0},"200132":{"alternatives":[{"baseDuration":-1,"condition":"is_basis_distance==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,607],"wisdomCheck":0},"200133":{"alternatives":[{"baseDuration":-1,"condition":"is_basis_distance==1","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200141":{"alternatives":[{"baseDuration":-1,"condition":"is_basis_distance==0","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,607],"wisdomCheck":0},"200142":{"alternatives":[{"baseDuration":-1,"condition":"is_basis_distance==0","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,607],"wisdomCheck":0},"200143":{"alternatives":[{"baseDuration":-1,"condition":"is_basis_distance==0","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200151":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403,601],"wisdomCheck":0},"200152":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403,601],"wisdomCheck":0},"200153":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==1","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":0},"200154":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":3},{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":2,"tags":[401,403,601],"wisdomCheck":0},"200161":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==2@ground_condition==3@ground_condition==4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403,601],"wisdomCheck":0},"200162":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==2@ground_condition==3@ground_condition==4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403,601],"wisdomCheck":0},"200163":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==2@ground_condition==3@ground_condition==4","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":0},"200171":{"alternatives":[{"baseDuration":-1,"condition":"season==1@season==5","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200172":{"alternatives":[{"baseDuration":-1,"condition":"season==1@season==5","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200173":{"alternatives":[{"baseDuration":-1,"condition":"season==1@season==5","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200174":{"alternatives":[{"baseDuration":-1,"condition":"season==1@season==5","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1},{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":2,"tags":[401,403,603],"wisdomCheck":0},"200181":{"alternatives":[{"baseDuration":-1,"condition":"season==2","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200182":{"alternatives":[{"baseDuration":-1,"condition":"season==2","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200183":{"alternatives":[{"baseDuration":-1,"condition":"season==2","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200191":{"alternatives":[{"baseDuration":-1,"condition":"season==3","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200192":{"alternatives":[{"baseDuration":-1,"condition":"season==3","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200193":{"alternatives":[{"baseDuration":-1,"condition":"season==3","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200194":{"alternatives":[{"baseDuration":-1,"condition":"season==3","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1},{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":2,"tags":[401,403,603],"wisdomCheck":0},"200201":{"alternatives":[{"baseDuration":-1,"condition":"season==4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200202":{"alternatives":[{"baseDuration":-1,"condition":"season==4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,603],"wisdomCheck":0},"200203":{"alternatives":[{"baseDuration":-1,"condition":"season==4","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200211":{"alternatives":[{"baseDuration":-1,"condition":"weather==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200212":{"alternatives":[{"baseDuration":-1,"condition":"weather==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200221":{"alternatives":[{"baseDuration":-1,"condition":"weather==2","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200222":{"alternatives":[{"baseDuration":-1,"condition":"weather==2","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200231":{"alternatives":[{"baseDuration":-1,"condition":"weather==3","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200232":{"alternatives":[{"baseDuration":-1,"condition":"weather==3","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200233":{"alternatives":[{"baseDuration":-1,"condition":"weather==3","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404],"wisdomCheck":0},"200241":{"alternatives":[{"baseDuration":-1,"condition":"weather==4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200242":{"alternatives":[{"baseDuration":-1,"condition":"weather==4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,602],"wisdomCheck":0},"200251":{"alternatives":[{"baseDuration":-1,"condition":"post_number<=3","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405,609],"wisdomCheck":0},"200252":{"alternatives":[{"baseDuration":-1,"condition":"post_number<=3","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405,609],"wisdomCheck":0},"200253":{"alternatives":[{"baseDuration":-1,"condition":"post_number<=3","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405],"wisdomCheck":0},"200261":{"alternatives":[{"baseDuration":-1,"condition":"post_number>=6","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,609],"wisdomCheck":0},"200262":{"alternatives":[{"baseDuration":-1,"condition":"post_number>=6","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,609],"wisdomCheck":0},"200263":{"alternatives":[{"baseDuration":-1,"condition":"post_number>=6","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200271":{"alternatives":[{"baseDuration":-1,"condition":"running_style_count_same<=1","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,613],"wisdomCheck":0},"200272":{"alternatives":[{"baseDuration":-1,"condition":"running_style_count_same<=1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,613],"wisdomCheck":0},"200281":{"alternatives":[{"baseDuration":-1,"condition":"running_style_count_same_rate>=40","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403,613],"wisdomCheck":0},"200282":{"alternatives":[{"baseDuration":-1,"condition":"running_style_count_same_rate>=40","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403,613],"wisdomCheck":0},"200283":{"alternatives":[{"baseDuration":-1,"condition":"running_style_count_same_rate>=40","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":0},"200291":{"alternatives":[{"baseDuration":-1,"condition":"running_style_equal_popularity_one==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,611],"wisdomCheck":0},"200292":{"alternatives":[{"baseDuration":-1,"condition":"running_style_equal_popularity_one==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[404,611],"wisdomCheck":0},"200301":{"alternatives":[{"baseDuration":-1,"condition":"popularity>=4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,611],"wisdomCheck":0},"200302":{"alternatives":[{"baseDuration":-1,"condition":"popularity>=4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,611],"wisdomCheck":0},"200311":{"alternatives":[{"baseDuration":-1,"condition":"grade==100","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"200321":{"alternatives":[{"baseDuration":-1,"condition":"popularity==1","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200331":{"alternatives":[{"baseDuration":24000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401],"wisdomCheck":1},"200332":{"alternatives":[{"baseDuration":24000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"200333":{"alternatives":[{"baseDuration":24000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":-2000,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"200341":{"alternatives":[{"baseDuration":30000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[403],"wisdomCheck":1},"200342":{"alternatives":[{"baseDuration":30000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"200343":{"alternatives":[{"baseDuration":30000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":-2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"200351":{"alternatives":[{"baseDuration":0,"condition":"corner_random==1@corner_random==2@corner_random==3@corner_random==4","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[402],"wisdomCheck":1},"200352":{"alternatives":[{"baseDuration":0,"condition":"corner_random==1@corner_random==2@corner_random==3@corner_random==4","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"200353":{"alternatives":[{"baseDuration":0,"condition":"corner_random==1@corner_random==2@corner_random==3@corner_random==4","durationScaling":1,"effects":[{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"200361":{"alternatives":[{"baseDuration":30000,"condition":"straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401],"wisdomCheck":1},"200362":{"alternatives":[{"baseDuration":30000,"condition":"straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"200371":{"alternatives":[{"baseDuration":30000,"condition":"straight_random==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401,403],"wisdomCheck":1},"200372":{"alternatives":[{"baseDuration":30000,"condition":"straight_random==1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"200381":{"alternatives":[{"baseDuration":0,"condition":"phase==1&corner==0","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[302,402],"wisdomCheck":1},"200382":{"alternatives":[{"baseDuration":0,"condition":"phase==1&corner==0","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[302,402],"wisdomCheck":1},"200391":{"alternatives":[{"baseDuration":0,"condition":"up_slope_random==1","durationScaling":1,"effects":[{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"200401":{"alternatives":[{"baseDuration":0,"condition":"accumulatetime>=2&is_surrounded==1","durationScaling":1,"effects":[{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"200411":{"alternatives":[{"baseDuration":30000,"condition":"last_straight_random==1&distance_diff_rate>=75","durationScaling":1,"effects":[{"modifier":-2000,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"200421":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance==200&order==1&bashin_diff_behind>=1","durationScaling":1,"effects":[{"modifier":-2000,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"200431":{"alternatives":[{"baseDuration":0,"condition":"always==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":10}],"precondition":""}],"rarity":2,"tags":[301,407],"wisdomCheck":1},"200432":{"alternatives":[{"baseDuration":0,"condition":"always==1","durationScaling":1,"effects":[{"modifier":9000,"scaling":1,"target":1,"type":10}],"precondition":""}],"rarity":1,"tags":[301,407],"wisdomCheck":1},"200433":{"alternatives":[{"baseDuration":0,"condition":"always==1","durationScaling":1,"effects":[{"modifier":15000,"scaling":1,"target":1,"type":10}],"precondition":""}],"rarity":1,"tags":[301,407],"wisdomCheck":1},"200441":{"alternatives":[{"baseDuration":20000,"condition":"phase<=1&accumulatetime>=5&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":2,"tags":[301,302,402,403],"wisdomCheck":1},"200442":{"alternatives":[{"baseDuration":20000,"condition":"phase<=1&accumulatetime>=5&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9},{"modifier":150,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":1,"tags":[301,302,402,403],"wisdomCheck":1},"200451":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==0","durationScaling":1,"effects":[{"modifier":450,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":2,"tags":[301,403],"wisdomCheck":1},"200452":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==0","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":1,"tags":[301,403],"wisdomCheck":1},"200461":{"alternatives":[{"baseDuration":18000,"condition":"phase==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401],"wisdomCheck":1},"200462":{"alternatives":[{"baseDuration":18000,"condition":"phase==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401],"wisdomCheck":1},"200471":{"alternatives":[{"baseDuration":0,"condition":"phase==1&change_order_onetime>0","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[302,402],"wisdomCheck":1},"200472":{"alternatives":[{"baseDuration":0,"condition":"phase==1&change_order_onetime>0","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[302,402],"wisdomCheck":1},"200481":{"alternatives":[{"baseDuration":0,"condition":"phase==1&is_surrounded==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[302,402],"wisdomCheck":1},"200482":{"alternatives":[{"baseDuration":0,"condition":"phase==1&is_surrounded==1","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[302,402],"wisdomCheck":1},"200491":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=1&is_lastspurt==1&hp_per>=1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":250,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":2,"tags":[303,403],"wisdomCheck":1},"200492":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=1&is_lastspurt==1&hp_per>=1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31},{"modifier":50,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":1,"tags":[303,403],"wisdomCheck":1},"200501":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":2,"tags":[303,403],"wisdomCheck":1},"200502":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":250,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":1,"tags":[303,403],"wisdomCheck":1},"200511":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_firsthalf_random==3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[303,401],"wisdomCheck":1},"200512":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_firsthalf_random==3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[303,401],"wisdomCheck":1},"200521":{"alternatives":[{"baseDuration":0,"condition":"accumulatetime>=2&order==1&bashin_diff_behind>=1","durationScaling":1,"effects":[{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"200531":{"alternatives":[{"baseDuration":12000,"condition":"running_style==1&phase==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[101,301,403],"wisdomCheck":1},"200532":{"alternatives":[{"baseDuration":12000,"condition":"running_style==1&phase==0","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[101,301,403],"wisdomCheck":1},"200541":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[101,302,401],"wisdomCheck":1},"200542":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[101,302,401],"wisdomCheck":1},"200551":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&is_finalcorner_random==1&order==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[101,303,403],"wisdomCheck":1},"200552":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&is_finalcorner_random==1&order==1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[101,303,403],"wisdomCheck":1},"200561":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[102,301,402],"wisdomCheck":1},"200562":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[102,301,402],"wisdomCheck":1},"200571":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[102,302,402],"wisdomCheck":1},"200572":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[102,302,402],"wisdomCheck":1},"200581":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&is_finalcorner_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[102,303,401],"wisdomCheck":1},"200582":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&is_finalcorner_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,303,401],"wisdomCheck":1},"200591":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[103,302,401],"wisdomCheck":1},"200592":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,302,401],"wisdomCheck":1},"200601":{"alternatives":[{"baseDuration":18000,"condition":"running_style==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[103,303,403],"wisdomCheck":1},"200602":{"alternatives":[{"baseDuration":18000,"condition":"running_style==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[103,303,403],"wisdomCheck":1},"200611":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&is_finalcorner==1&corner!=0&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[103,303,401],"wisdomCheck":1},"200612":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&is_finalcorner==1&corner!=0&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,303,401],"wisdomCheck":1},"200621":{"alternatives":[{"baseDuration":0,"condition":"running_style==4&phase_random==1&distance_diff_rate>=75","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[104,302,402],"wisdomCheck":1},"200622":{"alternatives":[{"baseDuration":0,"condition":"running_style==4&phase_random==1&distance_diff_rate>=75","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[104,302,402],"wisdomCheck":1},"200631":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_firsthalf_random==3&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":"phase==2&distance_diff_rate>=50"}],"rarity":2,"tags":[104,303,401],"wisdomCheck":1},"200632":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_firsthalf_random==3&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"phase==2&distance_diff_rate>=50"}],"rarity":1,"tags":[104,303,401],"wisdomCheck":1},"200641":{"alternatives":[{"baseDuration":9000,"condition":"running_style==4&is_lastspurt==1&corner==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[104,303,403],"wisdomCheck":1},"200642":{"alternatives":[{"baseDuration":9000,"condition":"running_style==4&is_lastspurt==1&corner==0","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[104,303,403],"wisdomCheck":1},"200651":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[201,303,403],"wisdomCheck":1},"200652":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[201,303,403],"wisdomCheck":1},"200662":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==1&order_rate>50","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[201,302,402,403],"wisdomCheck":1},"200671":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[201,303,401,403],"wisdomCheck":1},"200672":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[201,303,401,403],"wisdomCheck":1},"200681":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[202,301,401],"wisdomCheck":1},"200682":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,301,401],"wisdomCheck":1},"200691":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&order_rate>50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":-2000,"scaling":1,"target":9,"type":21}],"precondition":""}],"rarity":2,"tags":[202,301,402,406],"wisdomCheck":1},"200692":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&order_rate>50","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9},{"modifier":-500,"scaling":1,"target":9,"type":21}],"precondition":""}],"rarity":1,"tags":[202,301,402,406],"wisdomCheck":1},"200701":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[202,303,403],"wisdomCheck":1},"200702":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[202,303,403],"wisdomCheck":1},"200711":{"alternatives":[{"baseDuration":0,"condition":"distance_type==3&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[203,302,402],"wisdomCheck":1},"200712":{"alternatives":[{"baseDuration":0,"condition":"distance_type==3&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[203,302,402],"wisdomCheck":1},"200721":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[203,302,401],"wisdomCheck":1},"200722":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[203,302,401],"wisdomCheck":1},"200731":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_finalcorner==1&overtake_target_time>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[203,303,401,403],"wisdomCheck":1},"200732":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_finalcorner==1&overtake_target_time>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[203,303,401,403],"wisdomCheck":1},"200741":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[204,302,402],"wisdomCheck":1},"200742":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&phase_random==1","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[204,302,402],"wisdomCheck":1},"200751":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&is_finalcorner==1&corner!=0&lane_type==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[204,303,401],"wisdomCheck":1},"200752":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&is_finalcorner==1&corner!=0&lane_type==0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[204,303,401],"wisdomCheck":1},"200761":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==4&hp_per<=30","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[204,401,402],"wisdomCheck":1},"200762":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&hp_per<=30","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[204,402],"wisdomCheck":1},"200771":{"alternatives":[{"baseDuration":0,"condition":"phase==1&order_rate<=50&temptation_opponent_count_behind>=1","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":20,"type":9}],"precondition":""}],"rarity":1,"tags":[302,406],"wisdomCheck":1},"200772":{"alternatives":[{"baseDuration":0,"condition":"phase==1&order_rate<=50&temptation_opponent_count_behind>=1","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":20,"type":9}],"precondition":""}],"rarity":2,"tags":[302,406],"wisdomCheck":1},"200781":{"alternatives":[{"baseDuration":0,"condition":"phase==1&order_rate>50&temptation_opponent_count_infront>=1","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":19,"type":9}],"precondition":""}],"rarity":1,"tags":[302,406],"wisdomCheck":1},"200791":{"alternatives":[{"baseDuration":0,"condition":"running_style_temptation_opponent_count_nige>=1&is_temptation==0","durationScaling":1,"effects":[{"modifier":50000,"scaling":1,"target":21,"type":13}],"precondition":""}],"rarity":1,"tags":[406],"wisdomCheck":1},"200801":{"alternatives":[{"baseDuration":0,"condition":"running_style_temptation_opponent_count_senko>=1&is_temptation==0","durationScaling":1,"effects":[{"modifier":50000,"scaling":1,"target":21,"type":13}],"precondition":""}],"rarity":1,"tags":[406],"wisdomCheck":1},"200811":{"alternatives":[{"baseDuration":0,"condition":"running_style_temptation_opponent_count_sashi>=1&is_temptation==0","durationScaling":1,"effects":[{"modifier":50000,"scaling":1,"target":21,"type":13}],"precondition":""}],"rarity":1,"tags":[406],"wisdomCheck":1},"200821":{"alternatives":[{"baseDuration":0,"condition":"running_style_temptation_opponent_count_oikomi>=1&is_temptation==0","durationScaling":1,"effects":[{"modifier":50000,"scaling":1,"target":21,"type":13}],"precondition":""}],"rarity":1,"tags":[406],"wisdomCheck":1},"200831":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_nige_otherself>=1&phase_random==0&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[301,406],"wisdomCheck":1},"200841":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_nige_otherself>=1&phase_random==1","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[302,406],"wisdomCheck":1},"200851":{"alternatives":[{"baseDuration":30000,"condition":"running_style_count_nige_otherself>=1&phase_random==2","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":18,"type":21}],"precondition":""}],"rarity":1,"tags":[303,406],"wisdomCheck":1},"200861":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_senko_otherself>=1&phase_random==0&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[301,406],"wisdomCheck":1},"200871":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_senko_otherself>=1&phase_random==1","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[302,406],"wisdomCheck":1},"200881":{"alternatives":[{"baseDuration":30000,"condition":"running_style_count_senko_otherself>=1&phase_random==2","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":18,"type":21}],"precondition":""}],"rarity":1,"tags":[303,406],"wisdomCheck":1},"200891":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_sashi_otherself>=1&phase_random==0&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[301,406],"wisdomCheck":1},"200901":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_sashi_otherself>=1&phase_random==1","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[302,406],"wisdomCheck":1},"200911":{"alternatives":[{"baseDuration":30000,"condition":"running_style_count_sashi_otherself>=1&phase_random==2","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":18,"type":21}],"precondition":""}],"rarity":1,"tags":[303,406],"wisdomCheck":1},"200921":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_oikomi_otherself>=1&phase_random==0&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[301,406],"wisdomCheck":1},"200931":{"alternatives":[{"baseDuration":0,"condition":"running_style_count_oikomi_otherself>=1&phase_random==1","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":18,"type":9}],"precondition":""}],"rarity":1,"tags":[302,406],"wisdomCheck":1},"200941":{"alternatives":[{"baseDuration":30000,"condition":"running_style_count_oikomi_otherself>=1&phase_random==2","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":18,"type":21}],"precondition":""}],"rarity":1,"tags":[303,406],"wisdomCheck":1},"200951":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10101","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200952":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10101","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"200953":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10101","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"200961":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[201,401],"wisdomCheck":1},"200962":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[201,401],"wisdomCheck":1},"200963":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[201,401],"wisdomCheck":1},"200971":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[201,401],"wisdomCheck":1},"200972":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[201,401],"wisdomCheck":1},"200981":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase==1&bashin_diff_behind>=3&order==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[201,302,401],"wisdomCheck":1},"200982":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase==1&bashin_diff_behind>=3&order==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[201,302,401],"wisdomCheck":1},"200991":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_laterhalf_random==1&order>=2&order_rate<=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[201,302,403],"wisdomCheck":1},"200992":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_laterhalf_random==1&order>=2&order_rate<=50","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[201,302,403],"wisdomCheck":1},"201001":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==1&phase_random==1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[201,302,403],"wisdomCheck":1},"201002":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==1&phase_random==1","durationScaling":1,"effects":[{"modifier":250,"scaling":1,"target":1,"type":28},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[201,302,403],"wisdomCheck":1},"201011":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==0&order_rate<=50&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":2,"tags":[201,301,406],"wisdomCheck":1},"201012":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==0&order_rate<=50&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-2000,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":1,"tags":[201,301,406],"wisdomCheck":1},"201021":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==1&phase_random==0&order_rate>50&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":9,"type":9},{"modifier":-2000,"scaling":1,"target":9,"type":31}],"precondition":""}],"rarity":2,"tags":[201,301,406],"wisdomCheck":1},"201022":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==1&phase_random==0&order_rate>50&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":9,"type":9},{"modifier":-500,"scaling":1,"target":9,"type":31}],"precondition":""}],"rarity":1,"tags":[201,301,406],"wisdomCheck":1},"201031":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,401],"wisdomCheck":1},"201032":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,401],"wisdomCheck":1},"201041":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,401],"wisdomCheck":1},"201042":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,401],"wisdomCheck":1},"201051":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[202,302,401],"wisdomCheck":1},"201052":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,302,401],"wisdomCheck":1},"201061":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&distance_rate>=50&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[202,403],"wisdomCheck":1},"201062":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&distance_rate>=50&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[202,403],"wisdomCheck":1},"201071":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[202,401],"wisdomCheck":1},"201072":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,401],"wisdomCheck":1},"201081":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":-2000,"scaling":1,"target":10,"type":21},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[202,302,406],"wisdomCheck":1},"201082":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":10,"type":21},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,302,406],"wisdomCheck":1},"201091":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==0&order_rate>50&accumulatetime>=3","durationScaling":1,"effects":[{"modifier":-3000,"scaling":1,"target":9,"type":31}],"precondition":""}],"rarity":2,"tags":[202,301,406],"wisdomCheck":1},"201092":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==0&order_rate>50&accumulatetime>=3","durationScaling":1,"effects":[{"modifier":-1000,"scaling":1,"target":9,"type":31}],"precondition":""}],"rarity":1,"tags":[202,301,406],"wisdomCheck":1},"201101":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[203,401],"wisdomCheck":1},"201102":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[203,401],"wisdomCheck":1},"201103":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[203,401],"wisdomCheck":1},"201111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[203,401],"wisdomCheck":1},"201112":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[203,401],"wisdomCheck":1},"201113":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&all_corner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[203,401],"wisdomCheck":1},"201121":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==0","durationScaling":1,"effects":[{"modifier":150000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":2,"tags":[203,301,405],"wisdomCheck":1},"201122":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==0","durationScaling":1,"effects":[{"modifier":100000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[203,301,405],"wisdomCheck":1},"201131":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_random==1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[203,302,403],"wisdomCheck":1},"201132":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_random==1","durationScaling":1,"effects":[{"modifier":250,"scaling":1,"target":1,"type":28},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[203,302,403],"wisdomCheck":1},"201141":{"alternatives":[{"baseDuration":0,"condition":"distance_type==3&is_move_lane==1&accumulatetime>=10@distance_type==3&is_move_lane==2&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[203,402],"wisdomCheck":1},"201142":{"alternatives":[{"baseDuration":0,"condition":"distance_type==3&is_move_lane==1&accumulatetime>=10@distance_type==3&is_move_lane==2&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[203,402],"wisdomCheck":1},"201151":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":9,"type":21}],"precondition":""}],"rarity":2,"tags":[203,303,406],"wisdomCheck":1},"201152":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":9,"type":21}],"precondition":""}],"rarity":1,"tags":[203,303,406],"wisdomCheck":1},"201161":{"alternatives":[{"baseDuration":0,"condition":"distance_type==3&phase==1&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":9,"type":9}],"precondition":""}],"rarity":2,"tags":[203,302,406],"wisdomCheck":1},"201162":{"alternatives":[{"baseDuration":0,"condition":"distance_type==3&phase==1&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":9,"type":9}],"precondition":""}],"rarity":1,"tags":[203,302,406],"wisdomCheck":1},"201171":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[204,401],"wisdomCheck":1},"201172":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[204,401],"wisdomCheck":1},"201173":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[204,401],"wisdomCheck":1},"201181":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[204,401],"wisdomCheck":1},"201182":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[204,401],"wisdomCheck":1},"201191":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1&bashin_diff_behind>=1&order==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[204,302,401],"wisdomCheck":1},"201192":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1&bashin_diff_behind>=1&order==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[204,302,401],"wisdomCheck":1},"201201":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[204,402],"wisdomCheck":1},"201202":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[204,402],"wisdomCheck":1},"201211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase==2&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[204,303,401,403],"wisdomCheck":1},"201212":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase==2&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[204,303,401,403],"wisdomCheck":1},"201221":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&phase_random==1&order>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":9,"type":9},{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[204,302,402,406],"wisdomCheck":1},"201222":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&phase_random==1&order>=5","durationScaling":1,"effects":[{"modifier":-50,"scaling":1,"target":9,"type":9},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[204,302,402,406],"wisdomCheck":1},"201231":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==2","durationScaling":1,"effects":[{"modifier":-100000,"scaling":1,"target":9,"type":8}],"precondition":""}],"rarity":2,"tags":[204,303,406],"wisdomCheck":1},"201232":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==2","durationScaling":1,"effects":[{"modifier":-50000,"scaling":1,"target":9,"type":8}],"precondition":""}],"rarity":1,"tags":[204,303,406],"wisdomCheck":1},"201241":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[101,401],"wisdomCheck":1},"201242":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[101,401],"wisdomCheck":1},"201251":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[101,401],"wisdomCheck":1},"201252":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[101,401],"wisdomCheck":1},"201253":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&all_corner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[101,401],"wisdomCheck":1},"201261":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase==0&blocked_front_continuetime>=1@running_style==1&phase==0&blocked_side_continuetime>=1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":5000,"scaling":1,"target":1,"type":35}],"precondition":""}],"rarity":2,"tags":[101,301,403],"wisdomCheck":1},"201262":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase==0&blocked_front_continuetime>=1@running_style==1&phase==0&blocked_side_continuetime>=1","durationScaling":1,"effects":[{"modifier":250,"scaling":1,"target":1,"type":28},{"modifier":5000,"scaling":1,"target":1,"type":35}],"precondition":""}],"rarity":1,"tags":[101,301,403],"wisdomCheck":1},"201271":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase<=1&change_order_onetime>0&accumulatetime>=5@running_style==1&phase<=1&blocked_side_continuetime>=2&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[101,301,302,401],"wisdomCheck":1},"201272":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase<=1&change_order_onetime>0&accumulatetime>=5@running_style==1&phase<=1&blocked_side_continuetime>=2&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[101,301,302,401],"wisdomCheck":1},"201281":{"alternatives":[{"baseDuration":0,"condition":"running_style==1&slope==1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[101,402],"wisdomCheck":1},"201282":{"alternatives":[{"baseDuration":0,"condition":"running_style==1&slope==1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[101,402],"wisdomCheck":1},"201291":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase_random==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[101,303,403],"wisdomCheck":1},"201292":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase_random==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31},{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[101,303,403],"wisdomCheck":1},"201302":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase_random==0&order>=2&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-1000,"scaling":1,"target":9,"type":31}],"precondition":""}],"rarity":1,"tags":[101,301,406],"wisdomCheck":1},"201311":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,401],"wisdomCheck":1},"201312":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,401],"wisdomCheck":1},"201321":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,401],"wisdomCheck":1},"201322":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,401],"wisdomCheck":1},"201331":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&is_move_lane==1@running_style==2&is_move_lane==2","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[102,403],"wisdomCheck":1},"201332":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&is_move_lane==1@running_style==2&is_move_lane==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[102,403],"wisdomCheck":1},"201341":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&down_slope_random==1","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[102,403],"wisdomCheck":1},"201342":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&down_slope_random==1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[102,403],"wisdomCheck":1},"201351":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[102,302,402],"wisdomCheck":1},"201352":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_random==1","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[102,302,402],"wisdomCheck":1},"201361":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1&order_rate>40","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[102,302,403],"wisdomCheck":1},"201362":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1&order_rate>40","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[102,302,403],"wisdomCheck":1},"201371":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":-50000,"scaling":1,"target":10,"type":8}],"precondition":""}],"rarity":2,"tags":[102,303,406],"wisdomCheck":1},"201372":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":-30000,"scaling":1,"target":10,"type":8}],"precondition":""}],"rarity":1,"tags":[102,303,406],"wisdomCheck":1},"201381":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,401],"wisdomCheck":1},"201382":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,401],"wisdomCheck":1},"201383":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[103,401],"wisdomCheck":1},"201391":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,401],"wisdomCheck":1},"201392":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,401],"wisdomCheck":1},"201393":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&all_corner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[103,401],"wisdomCheck":1},"201401":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[103,403],"wisdomCheck":1},"201402":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[103,403],"wisdomCheck":1},"201411":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&up_slope_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[103,401],"wisdomCheck":1},"201412":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&up_slope_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,401],"wisdomCheck":1},"201421":{"alternatives":[{"baseDuration":0,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[103,302,402],"wisdomCheck":1},"201422":{"alternatives":[{"baseDuration":0,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[103,302,402],"wisdomCheck":1},"201431":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_random==1","durationScaling":1,"effects":[{"modifier":150000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":2,"tags":[103,302,405],"wisdomCheck":1},"201432":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_random==1","durationScaling":1,"effects":[{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[103,302,405],"wisdomCheck":1},"201441":{"alternatives":[{"baseDuration":0,"condition":"running_style==3&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":4,"type":9}],"precondition":""}],"rarity":2,"tags":[103,303,406],"wisdomCheck":1},"201442":{"alternatives":[{"baseDuration":0,"condition":"running_style==3&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":4,"type":9}],"precondition":""}],"rarity":1,"tags":[103,303,406],"wisdomCheck":1},"201451":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&straight_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[104,401],"wisdomCheck":1},"201452":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&straight_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[104,401],"wisdomCheck":1},"201453":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[104,401],"wisdomCheck":1},"201461":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&all_corner_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[104,401],"wisdomCheck":1},"201462":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&all_corner_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[104,401],"wisdomCheck":1},"201471":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&is_move_lane==1@running_style==4&is_move_lane==2","durationScaling":1,"effects":[{"modifier":100000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":2,"tags":[104,405],"wisdomCheck":1},"201472":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&is_move_lane==1@running_style==4&is_move_lane==2","durationScaling":1,"effects":[{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[104,405],"wisdomCheck":1},"201481":{"alternatives":[{"baseDuration":0,"condition":"running_style==4&slope==2&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[104,402],"wisdomCheck":1},"201482":{"alternatives":[{"baseDuration":0,"condition":"running_style==4&slope==2&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[104,402],"wisdomCheck":1},"201491":{"alternatives":[{"baseDuration":0,"condition":"running_style==4&infront_near_lane_time>=1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[104,402],"wisdomCheck":1},"201492":{"alternatives":[{"baseDuration":0,"condition":"running_style==4&infront_near_lane_time>=1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[104,402],"wisdomCheck":1},"201501":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":150000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":2,"tags":[104,303,405],"wisdomCheck":1},"201502":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[104,303,405],"wisdomCheck":1},"201511":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_random==2&order>=2","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":4,"type":21}],"precondition":""}],"rarity":2,"tags":[104,303,406],"wisdomCheck":1},"201512":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_random==2&order>=2","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":4,"type":21}],"precondition":""}],"rarity":1,"tags":[104,303,406],"wisdomCheck":1},"201521":{"alternatives":[{"baseDuration":-1,"condition":"running_style==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5},{"modifier":100000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[101,405,612],"wisdomCheck":0},"201522":{"alternatives":[{"baseDuration":-1,"condition":"running_style==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":5},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[101,405,612],"wisdomCheck":0},"201531":{"alternatives":[{"baseDuration":-1,"condition":"running_style==2","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5},{"modifier":100000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[102,405,612],"wisdomCheck":0},"201532":{"alternatives":[{"baseDuration":-1,"condition":"running_style==2","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":5},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[102,405,612],"wisdomCheck":0},"201541":{"alternatives":[{"baseDuration":-1,"condition":"running_style==3","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5},{"modifier":100000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[103,405,612],"wisdomCheck":0},"201542":{"alternatives":[{"baseDuration":-1,"condition":"running_style==3","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":5},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[103,405,612],"wisdomCheck":0},"201551":{"alternatives":[{"baseDuration":-1,"condition":"running_style==4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5},{"modifier":100000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[104,405,612],"wisdomCheck":0},"201552":{"alternatives":[{"baseDuration":-1,"condition":"running_style==4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":5},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[104,405,612],"wisdomCheck":0},"201561":{"alternatives":[{"baseDuration":-1,"condition":"random_lot==50&post_number==7","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1},{"modifier":600000,"scaling":1,"target":1,"type":2},{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":2,"tags":[401,402,403,609],"wisdomCheck":1},"201562":{"alternatives":[{"baseDuration":-1,"condition":"random_lot==50&post_number==7","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1},{"modifier":400000,"scaling":1,"target":1,"type":2},{"modifier":400000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":1,"tags":[401,402,403,609],"wisdomCheck":1},"201571":{"alternatives":[{"baseDuration":0,"condition":"remain_distance<=778&remain_distance>=776","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"201581":{"alternatives":[{"baseDuration":30000,"condition":"up_slope_random==1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"201591":{"alternatives":[{"baseDuration":30000,"condition":"near_count>=3&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"201592":{"alternatives":[{"baseDuration":30000,"condition":"near_count>=3&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401],"wisdomCheck":1},"201601":{"alternatives":[{"baseDuration":30000,"condition":"activate_count_start>=3","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[301,403],"wisdomCheck":1},"201611":{"alternatives":[{"baseDuration":30000,"condition":"activate_count_middle>=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401],"wisdomCheck":1},"201612":{"alternatives":[{"baseDuration":30000,"condition":"activate_count_middle>=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401],"wisdomCheck":1},"201621":{"alternatives":[{"baseDuration":0,"condition":"activate_count_end_after>=3","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[303,402],"wisdomCheck":1},"201631":{"alternatives":[{"baseDuration":-1,"condition":"same_skill_horse_count>=5","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,613],"wisdomCheck":0},"201641":{"alternatives":[{"baseDuration":-1,"condition":"same_skill_horse_count==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,613],"wisdomCheck":0},"201651":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=3&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"201652":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=3&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401],"wisdomCheck":1},"201661":{"alternatives":[{"baseDuration":30000,"condition":"behind_near_lane_time>=3&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"201662":{"alternatives":[{"baseDuration":30000,"condition":"behind_near_lane_time>=3&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401],"wisdomCheck":1},"201671":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase==1&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401,502],"wisdomCheck":1},"201672":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase==1&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401,502],"wisdomCheck":1},"201681":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==2","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[303,403,502],"wisdomCheck":1},"201682":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==2","durationScaling":1,"effects":[{"modifier":250,"scaling":1,"target":1,"type":28},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[303,403,502],"wisdomCheck":1},"201691":{"alternatives":[{"baseDuration":0,"condition":"running_style==3&phase_laterhalf_random==0&order_rate>=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[103,301,402],"wisdomCheck":1},"201692":{"alternatives":[{"baseDuration":0,"condition":"running_style==3&phase_laterhalf_random==0&order_rate>=40","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[103,301,402],"wisdomCheck":1},"201701":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_lastspurt==1&corner==0&order_rate>=20&order_rate<=60","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[203,303,401],"wisdomCheck":1},"201702":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_lastspurt==1&corner==0&order_rate>=20&order_rate<=60","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[203,303,401],"wisdomCheck":1},"201801":{"alternatives":[{"baseDuration":-1,"condition":"ground_condition==1","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"201901":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&phase_firsthalf_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[102,303,403],"wisdomCheck":1},"201902":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&phase_firsthalf_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[102,303,403],"wisdomCheck":1},"202001":{"alternatives":[{"baseDuration":18000,"condition":"ground_type==2&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401,402,502],"wisdomCheck":1},"202002":{"alternatives":[{"baseDuration":0,"condition":"ground_type==2&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[302,402,502],"wisdomCheck":1},"202011":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==4&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[204,302,401],"wisdomCheck":1},"202012":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==4&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[204,302,401],"wisdomCheck":1},"202021":{"alternatives":[{"baseDuration":40000,"condition":"running_style==4&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[104,302,401],"wisdomCheck":1},"202022":{"alternatives":[{"baseDuration":40000,"condition":"running_style==4&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[104,302,401],"wisdomCheck":1},"202031":{"alternatives":[{"baseDuration":18000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27},{"modifier":-10000,"scaling":8,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[401],"wisdomCheck":1},"202032":{"alternatives":[{"baseDuration":18000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":-10000,"scaling":8,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"202041":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==1&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[201,302,401],"wisdomCheck":1},"202042":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==1&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[201,302,401],"wisdomCheck":1},"202051":{"alternatives":[{"baseDuration":-1,"condition":"running_style==1","durationScaling":1,"effects":[{"modifier":0,"scaling":1,"target":1,"type":6}],"precondition":""}],"rarity":2,"tags":[101,612],"wisdomCheck":0},"202061":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&is_finalcorner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[204,303,401],"wisdomCheck":1},"202071":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==4&phase_firsthalf_random==1&order_rate>=40&order_rate<=80","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9},{"modifier":-1500,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":2,"tags":[204,302,402],"wisdomCheck":1},"202072":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==4&phase_firsthalf_random==1&order_rate>=40&order_rate<=80","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":9},{"modifier":-1500,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":1,"tags":[204,302,402],"wisdomCheck":1},"202081":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[203,303,403],"wisdomCheck":1},"202082":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[203,303,403],"wisdomCheck":1},"202091":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase==1&order_rate<=80&order_rate>=30&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[203,302,401,402],"wisdomCheck":1},"202092":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase==1&order_rate<=80&order_rate>=30&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":50,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[203,302,401,402],"wisdomCheck":1},"202101":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[203,302,401],"wisdomCheck":1},"202102":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[203,302,401],"wisdomCheck":1},"202111":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==2&is_finalcorner_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[202,303,401],"wisdomCheck":1},"202112":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==2&is_finalcorner_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,303,401],"wisdomCheck":1},"202121":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&distance_rate_after_random==50&order_rate>=30&order_rate<=80","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[103,401,403],"wisdomCheck":1},"202122":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&distance_rate_after_random==50&order_rate>=30&order_rate<=80","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[103,401,403],"wisdomCheck":1},"202131":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==3&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":-1500,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":2,"tags":[203,302,401,406],"wisdomCheck":1},"202132":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==3&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":-350,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":1,"tags":[203,302,401,406],"wisdomCheck":1},"202141":{"alternatives":[{"baseDuration":-1,"condition":"always==1","durationScaling":1,"effects":[{"modifier":850,"scaling":1,"target":1,"type":14},{"modifier":-400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[301,405,407],"wisdomCheck":0},"202151":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&phase_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27},{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[103,302,401],"wisdomCheck":1},"202152":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&phase_random==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[103,302,401],"wisdomCheck":1},"202161":{"alternatives":[{"baseDuration":-1,"condition":"always==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5},{"modifier":-30000,"scaling":1,"target":1,"type":29}],"precondition":""}],"rarity":1,"tags":[405,615],"wisdomCheck":0},"202171":{"alternatives":[{"baseDuration":24000,"condition":"down_slope_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401],"wisdomCheck":1},"202172":{"alternatives":[{"baseDuration":24000,"condition":"down_slope_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"202181":{"alternatives":[{"baseDuration":-1,"condition":"always==1","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":4},{"modifier":-400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[404,405],"wisdomCheck":0},"202191":{"alternatives":[{"baseDuration":0,"condition":"is_badstart==0&running_style==2&distance_type==4&phase_firsthalf_random==1","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[102,204,302,402],"wisdomCheck":1},"202192":{"alternatives":[{"baseDuration":0,"condition":"is_badstart==0&running_style==2&distance_type==4&phase_firsthalf_random==1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[102,204,302,402],"wisdomCheck":1},"202201":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10103","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"202202":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10103","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"202203":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10103","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"202211":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10104","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"202212":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10104","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"202213":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10104","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"202221":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10105","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"202222":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10105","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402,604],"wisdomCheck":0},"202223":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10105","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":2}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":0},"202231":{"alternatives":[{"baseDuration":-1,"condition":"time==4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405,605],"wisdomCheck":0},"202232":{"alternatives":[{"baseDuration":-1,"condition":"time==4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405,605],"wisdomCheck":0},"202233":{"alternatives":[{"baseDuration":-1,"condition":"time==4","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405],"wisdomCheck":0},"202241":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10001@track_id==10002@track_id==10004@track_id==10010@track_id==10103@track_id==10104","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405,608],"wisdomCheck":0},"202242":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10001@track_id==10002@track_id==10004@track_id==10010@track_id==10103@track_id==10104","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405,608],"wisdomCheck":0},"202243":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10001@track_id==10002@track_id==10004@track_id==10010@track_id==10103@track_id==10104","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[405],"wisdomCheck":0},"202251":{"alternatives":[{"baseDuration":-1,"condition":"is_dirtgrade==1","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,606],"wisdomCheck":0},"202252":{"alternatives":[{"baseDuration":-1,"condition":"is_dirtgrade==1","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,606],"wisdomCheck":0},"202253":{"alternatives":[{"baseDuration":-1,"condition":"is_dirtgrade==1","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":0},"202261":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401,502],"wisdomCheck":1},"202262":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401,502],"wisdomCheck":1},"202271":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401,502],"wisdomCheck":1},"202272":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401,502],"wisdomCheck":1},"202281":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==3&order_rate<=50&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[303,401,502],"wisdomCheck":1},"202282":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==3&order_rate<=50&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[303,401,502],"wisdomCheck":1},"202291":{"alternatives":[{"baseDuration":18000,"condition":"ground_type==2&order_rate>=50&activate_count_heal>=1&distance_rate<=42&phase==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401,502],"wisdomCheck":1},"202292":{"alternatives":[{"baseDuration":18000,"condition":"ground_type==2&order_rate>=50&activate_count_heal>=1&distance_rate<=42&phase==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401,502],"wisdomCheck":1},"202301":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&accumulatetime>=5&infront_near_lane_time>=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[401,502],"wisdomCheck":1},"202302":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&accumulatetime>=5&infront_near_lane_time>=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,502],"wisdomCheck":1},"202303":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&accumulatetime>=5&infront_near_lane_time>=3","durationScaling":1,"effects":[{"modifier":-2000,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":1,"tags":[401,502],"wisdomCheck":1},"202311":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[303,403,502],"wisdomCheck":1},"202312":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[303,403,502],"wisdomCheck":1},"202321":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==2&order_rate>=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[303,403,502],"wisdomCheck":1},"202322":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==2&order_rate>=50","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[303,403,502],"wisdomCheck":1},"202331":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&base_power>=1200","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1}],"precondition":""},{"baseDuration":-1,"condition":"ground_type==2&base_power>=1000&base_power<1200","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":2,"tags":[401,502,610,614],"wisdomCheck":0},"202332":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&base_power>=1200","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""},{"baseDuration":-1,"condition":"ground_type==2&base_power>=1000&base_power<1200","durationScaling":1,"effects":[{"modifier":200000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,502,610,614],"wisdomCheck":0},"202341":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&ground_condition==3@ground_type==2&ground_condition==4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1},{"modifier":600000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":2,"tags":[401,403,502,601,610],"wisdomCheck":0},"202342":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&ground_condition==3@ground_type==2&ground_condition==4","durationScaling":1,"effects":[{"modifier":600000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,502,601,610],"wisdomCheck":0},"202343":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&ground_condition==3@ground_type==2&ground_condition==4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,502,601,610],"wisdomCheck":0},"202344":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&ground_condition==3@ground_type==2&ground_condition==4","durationScaling":1,"effects":[{"modifier":-400000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":1,"tags":[401,502],"wisdomCheck":0},"202351":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&accumulatetime>=10&phase==0&order<=1&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":2,"tags":[301,406,502],"wisdomCheck":1},"202352":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&accumulatetime>=10&phase==0&order<=1&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":1,"tags":[301,406,502],"wisdomCheck":1},"202361":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&distance_rate>=50&is_other_character_activate_advantage_skill==9","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":23,"type":21}],"precondition":""}],"rarity":2,"tags":[406,502],"wisdomCheck":1},"202362":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&distance_rate>=50&is_other_character_activate_advantage_skill==9","durationScaling":1,"effects":[{"modifier":-1500,"scaling":1,"target":23,"type":21}],"precondition":""}],"rarity":1,"tags":[406,502],"wisdomCheck":1},"202371":{"alternatives":[{"baseDuration":24000,"condition":"phase_random==1&running_style==2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[102,302,401],"wisdomCheck":1},"202372":{"alternatives":[{"baseDuration":24000,"condition":"phase_random==1&running_style==2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,302,401],"wisdomCheck":1},"202381":{"alternatives":[{"baseDuration":24000,"condition":"phase_random==1&running_style==4&order_rate>=75","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":2,"tags":[104,302,401,403],"wisdomCheck":1},"202382":{"alternatives":[{"baseDuration":24000,"condition":"phase_random==1&running_style==4&order_rate>=75","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":1,"tags":[104,302,401,403],"wisdomCheck":1},"202391":{"alternatives":[{"baseDuration":27000,"condition":"phase_firsthalf_random==1&running_style==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27},{"modifier":-400,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[101,302,401],"wisdomCheck":1},"202392":{"alternatives":[{"baseDuration":27000,"condition":"phase_firsthalf_random==1&running_style==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":-400,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[101,302,401],"wisdomCheck":1},"202401":{"alternatives":[{"baseDuration":20000,"condition":"distance_type==1&phase>=2&order_rate>=50&is_overtake==1@distance_type==2&phase>=2&order_rate>=50&is_overtake==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[201,202,303,403],"wisdomCheck":1},"202402":{"alternatives":[{"baseDuration":20000,"condition":"distance_type==1&phase>=2&order_rate>=50&is_overtake==1@distance_type==2&phase>=2&order_rate>=50&is_overtake==1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[201,202,303,403],"wisdomCheck":1},"202411":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&order>=2&distance_diff_top<=5&distance_rate>=60&phase==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[102,302,401],"wisdomCheck":1},"202412":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&order>=2&distance_diff_top<=5&distance_rate>=60&phase==1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,302,401],"wisdomCheck":1},"202421":{"alternatives":[{"baseDuration":15000,"condition":"distance_type==4&running_style==3&is_lastspurt==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[103,204,303,403],"wisdomCheck":1},"202422":{"alternatives":[{"baseDuration":15000,"condition":"distance_type==4&running_style==3&is_lastspurt==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31},{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[103,204,303,403],"wisdomCheck":1},"202431":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&running_style==2&phase_laterhalf_random==1&distance_diff_top<=10","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[102,203,302,401,403],"wisdomCheck":1},"202432":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&running_style==2&phase_laterhalf_random==1&distance_diff_top<=10","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[102,203,302,401,403],"wisdomCheck":1},"202441":{"alternatives":[{"baseDuration":-1,"condition":"popularity<=3&random_lot==30","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":3},{"modifier":800000,"scaling":1,"target":1,"type":4}],"precondition":""},{"baseDuration":-1,"condition":"popularity>=4&random_lot==60","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":3},{"modifier":800000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":2,"tags":[401,403,404,611],"wisdomCheck":0},"202442":{"alternatives":[{"baseDuration":-1,"condition":"popularity<=3&random_lot==15","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1},{"modifier":400000,"scaling":1,"target":1,"type":3},{"modifier":400000,"scaling":1,"target":1,"type":4}],"precondition":""},{"baseDuration":-1,"condition":"popularity>=4&random_lot==30","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":1},{"modifier":400000,"scaling":1,"target":1,"type":3},{"modifier":400000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":1,"tags":[401,403,404,611],"wisdomCheck":0},"202451":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&is_finalcorner==1&corner==0&order>=2&distance_diff_top<=10","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[103,303,401],"wisdomCheck":1},"202452":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&is_finalcorner==1&corner==0&order>=2&distance_diff_top<=10","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[103,303,401],"wisdomCheck":1},"202461":{"alternatives":[{"baseDuration":24000,"condition":"running_style==1&is_finalcorner==1&corner==0&order==1&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[101,303,401],"wisdomCheck":1},"202462":{"alternatives":[{"baseDuration":24000,"condition":"running_style==1&is_finalcorner==1&corner==0&order==1&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[101,303,401],"wisdomCheck":1},"202471":{"alternatives":[{"baseDuration":24000,"condition":"running_style==2&distance_rate>=50&is_overtake==1@running_style==3&distance_rate>=50&is_overtake==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[102,103,401],"wisdomCheck":1},"202472":{"alternatives":[{"baseDuration":24000,"condition":"running_style==2&distance_rate>=50&is_overtake==1@running_style==3&distance_rate>=50&is_overtake==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[102,103,401],"wisdomCheck":1},"202481":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==4&running_style==2&phase==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":"distance_diff_top<=10&distance_rate>=60&phase==1"}],"rarity":2,"tags":[102,204,303,403],"wisdomCheck":1},"202482":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==4&running_style==2&phase==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":"distance_diff_top<=10&distance_rate>=60&phase==1"}],"rarity":1,"tags":[102,204,303,403],"wisdomCheck":1},"202491":{"alternatives":[{"baseDuration":12000,"condition":"running_style==4&phase_firsthalf_random==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=66&order_rate_out50_continue==1&temptation_count==0"}],"rarity":2,"tags":[104,303,403],"wisdomCheck":1},"202492":{"alternatives":[{"baseDuration":12000,"condition":"running_style==4&phase_firsthalf_random==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=66&order_rate_out50_continue==1&temptation_count==0"}],"rarity":1,"tags":[104,303,403],"wisdomCheck":1},"202501":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[202,302,401],"wisdomCheck":1},"202502":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,302,401],"wisdomCheck":1},"202511":{"alternatives":[{"baseDuration":-1,"condition":"always==1","durationScaling":1,"effects":[{"modifier":100000,"scaling":1,"target":1,"type":29}],"precondition":""}],"rarity":1,"tags":[405],"wisdomCheck":0},"202521":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&corner_random==3&order_rate>=50@distance_type==4&corner_random==3&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":2,"tags":[203,204,403],"wisdomCheck":1},"202522":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&corner_random==3&order_rate>=50@distance_type==4&corner_random==3&order_rate>=50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":1,"tags":[203,204,403],"wisdomCheck":1},"202531":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_random==1@distance_type==3&phase_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[202,203,302,401],"wisdomCheck":1},"202532":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_random==1@distance_type==3&phase_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[202,203,302,401],"wisdomCheck":1},"202551":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":22},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[402,403],"wisdomCheck":1},"202552":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":22},{"modifier":35,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402,403],"wisdomCheck":1},"210011":{"alternatives":[{"baseDuration":18000,"condition":"phase_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":3,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401,802],"wisdomCheck":1},"210012":{"alternatives":[{"baseDuration":18000,"condition":"phase_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":3,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401,802],"wisdomCheck":1},"210021":{"alternatives":[{"baseDuration":0,"condition":"phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":4,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[302,402,802],"wisdomCheck":1},"210022":{"alternatives":[{"baseDuration":0,"condition":"phase_random==1","durationScaling":1,"effects":[{"modifier":150,"scaling":4,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[302,402,802],"wisdomCheck":1},"210031":{"alternatives":[{"baseDuration":12000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":5,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[303,403,802],"wisdomCheck":1},"210032":{"alternatives":[{"baseDuration":12000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":2000,"scaling":5,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[303,403,802],"wisdomCheck":1},"210041":{"alternatives":[{"baseDuration":18000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":2500,"scaling":6,"target":1,"type":27},{"modifier":3000,"scaling":6,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[303,401,403,802],"wisdomCheck":1},"210042":{"alternatives":[{"baseDuration":18000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":500,"scaling":6,"target":1,"type":27},{"modifier":1000,"scaling":6,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[303,401,403,802],"wisdomCheck":1},"210051":{"alternatives":[{"baseDuration":40000,"condition":"phase_random==0","durationScaling":1,"effects":[{"modifier":350,"scaling":7,"target":1,"type":28},{"modifier":150000,"scaling":7,"target":1,"type":8}],"precondition":""}],"rarity":2,"tags":[301,403,405,802],"wisdomCheck":1},"210052":{"alternatives":[{"baseDuration":40000,"condition":"phase_random==0","durationScaling":1,"effects":[{"modifier":150,"scaling":7,"target":1,"type":28},{"modifier":50000,"scaling":7,"target":1,"type":8}],"precondition":""}],"rarity":1,"tags":[301,403,405,802],"wisdomCheck":1},"210061":{"alternatives":[{"baseDuration":12000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":2500,"scaling":10,"target":1,"type":27},{"modifier":3000,"scaling":10,"target":1,"type":31},{"modifier":350,"scaling":10,"target":1,"type":9}],"precondition":""}],"rarity":2,"tags":[401,402,403,804],"wisdomCheck":1},"210062":{"alternatives":[{"baseDuration":12000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":500,"scaling":10,"target":1,"type":27},{"modifier":1000,"scaling":10,"target":1,"type":31},{"modifier":50,"scaling":10,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[401,402,403,804],"wisdomCheck":1},"210071":{"alternatives":[{"baseDuration":12000,"condition":"distance_rate_after_random==50&order_rate<=65","durationScaling":1,"effects":[{"modifier":3500,"scaling":12,"target":1,"type":27},{"modifier":2000,"scaling":12,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[401,403,803],"wisdomCheck":1},"210072":{"alternatives":[{"baseDuration":12000,"condition":"distance_rate_after_random==50&order_rate<=65","durationScaling":1,"effects":[{"modifier":1500,"scaling":12,"target":1,"type":27},{"modifier":700,"scaling":12,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403,803],"wisdomCheck":1},"210081":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_random==3","durationScaling":1,"effects":[{"modifier":3500,"scaling":13,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[303,401,801],"wisdomCheck":1},"210082":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_random==3","durationScaling":1,"effects":[{"modifier":1500,"scaling":13,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[303,401,801],"wisdomCheck":1},"210091":{"alternatives":[{"baseDuration":20000,"condition":"phase_laterhalf_random==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401,801],"wisdomCheck":1},"210101":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==3&hp_per>=2&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":-200,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[303,401,801],"wisdomCheck":1},"210111":{"alternatives":[{"baseDuration":40000,"condition":"phase==3&is_overtake==1&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[303,401,801],"wisdomCheck":1},"210121":{"alternatives":[{"baseDuration":12000,"condition":"compete_fight_count>0","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[303,403,801],"wisdomCheck":1},"210131":{"alternatives":[{"baseDuration":20000,"condition":"activate_count_later_half>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,801],"wisdomCheck":1},"210141":{"alternatives":[{"baseDuration":-1,"condition":"motivation>=4","durationScaling":1,"effects":[{"modifier":400000,"scaling":1,"target":1,"type":2},{"modifier":400000,"scaling":1,"target":1,"type":4},{"modifier":400000,"scaling":1,"target":1,"type":5}],"precondition":""}],"rarity":1,"tags":[402,404,405,615,801],"wisdomCheck":1},"210261":{"alternatives":[{"baseDuration":18000,"condition":"phase==1&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":2,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[302,401,805],"wisdomCheck":1},"210262":{"alternatives":[{"baseDuration":18000,"condition":"phase==1&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":2,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[302,401,805],"wisdomCheck":1},"210271":{"alternatives":[{"baseDuration":15000,"condition":"phase_firsthalf_random==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":2,"target":1,"type":31}],"precondition":""}],"rarity":2,"tags":[301,403,805],"wisdomCheck":1},"210272":{"alternatives":[{"baseDuration":15000,"condition":"phase_firsthalf_random==0","durationScaling":1,"effects":[{"modifier":2000,"scaling":2,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[301,403,805],"wisdomCheck":1},"210281":{"alternatives":[{"baseDuration":24000,"condition":"phase_laterhalf_random==2","durationScaling":1,"effects":[{"modifier":3500,"scaling":2,"target":1,"type":27}],"precondition":""}],"rarity":2,"tags":[303,401,805],"wisdomCheck":1},"210282":{"alternatives":[{"baseDuration":24000,"condition":"phase_laterhalf_random==2","durationScaling":1,"effects":[{"modifier":1500,"scaling":2,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[303,401,805],"wisdomCheck":1},"300131":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance>=350&remain_distance<=400","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"300141":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance>=350&remain_distance<=400","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":5,"tags":[401],"wisdomCheck":0},"900011":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&order>=1&order_rate<=50&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":22},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900021":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&order==1&bashin_diff_behind>=1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900031":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order<=3&bashin_diff_infront<=1&is_overtake==1"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900041":{"alternatives":[{"baseDuration":24000,"condition":"is_finalcorner==1&order<=5&order_rate<=50","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900051":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=300","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order_rate<=40&behind_near_lane_time_set1>=1"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900061":{"alternatives":[{"baseDuration":30000,"condition":"order>=2&order<=5&order_rate<=50&remain_distance<=201&remain_distance>=199","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900071":{"alternatives":[{"baseDuration":36000,"condition":"distance_rate>=50&distance_rate<=60&order_rate>50","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900081":{"alternatives":[{"baseDuration":30000,"condition":"order>=3&order_rate<=50&remain_distance<=200&bashin_diff_infront<=1@order>=3&order_rate<=50&remain_distance<=200&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900091":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&order==1&bashin_diff_behind<=1@distance_rate>=50&order==2&is_overtake==1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900101":{"alternatives":[{"baseDuration":24000,"condition":"is_finalcorner_laterhalf==1&corner!=0&order>=3&order_rate<=40","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900111":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&change_order_onetime<0&order>=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900121":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_behind_in==1&change_order_onetime<0&order_rate>=40"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900131":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner!=0&distance_diff_rate<=30&distance_type==4&lastspurt==2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"is_finalcorner==1&corner!=0&distance_diff_rate<=30","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900141":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&hp_per>=30&order<=2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900151":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&bashin_diff_behind<=1&order<=4@is_finalcorner==1&bashin_diff_infront<=1&order<=4","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900161":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&order>=2&order_rate<=75&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"phase==1&blocked_side_continuetime>=2"},{"baseDuration":30000,"condition":"is_finalcorner==1&order>=2&order_rate<=75&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900171":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&change_order_up_end_after>=3&corner==0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[406],"wisdomCheck":1},"900181":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner!=0&order>=3&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900191":{"alternatives":[{"baseDuration":30000,"condition":"change_order_up_end_after>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900201":{"alternatives":[{"baseDuration":24000,"condition":"phase>=2&corner!=0&order==1","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900211":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&corner==0&order_rate>=70&order_rate<=75&is_overtake==1@distance_rate>=50&corner==0&order_rate<=30&order_rate>=20","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900221":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&order>=2&order_rate<=40&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900231":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&is_finalcorner==1&order<=4&temptation_count==0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"phase>=2&is_finalcorner==1&order<=4","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900241":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&blocked_side_continuetime>=2&order<=3","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900251":{"alternatives":[{"baseDuration":36000,"condition":"distance_rate>=50&order_rate>=40&order_rate<=70","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":-250,"scaling":1,"target":9,"type":21}],"precondition":""}],"rarity":1,"tags":[401,406],"wisdomCheck":1},"900261":{"alternatives":[{"baseDuration":30000,"condition":"is_badstart==0&order<=3&is_finalcorner==1&corner==0&order_rate_in20_continue==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"is_badstart==0&order<=3&is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900271":{"alternatives":[{"baseDuration":24000,"condition":"phase>=2&corner!=0&order_rate>=65&order_rate<=70","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900281":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=45&distance_rate<=60&order>=3&order_rate<=50&hp_per<=70","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900291":{"alternatives":[{"baseDuration":30000,"condition":"distance_diff_top<=5&remain_distance<=300&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900301":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order<=4&change_order_onetime<0"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900311":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=299&remain_distance>=295&order<=2&slope==0@remain_distance<=299&remain_distance>=295&order<=2&slope==2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"remain_distance<=305&remain_distance>=300&slope==1"},{"baseDuration":30000,"condition":"remain_distance<=299&remain_distance>=295&order<=2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900321":{"alternatives":[{"baseDuration":24000,"condition":"distance_rate>=50&corner!=0&order>=3&order_rate<=40","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9},{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,402],"wisdomCheck":1},"900331":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&distance_diff_top>=5&order_rate<80","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&distance_diff_top>=5&order_rate>=80","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900341":{"alternatives":[{"baseDuration":30000,"condition":"compete_fight_count>0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"distance_rate>=50&order_rate_out40_continue==1"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900351":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&order<=5","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&blocked_side_continuetime>=2"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900361":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":28}],"precondition":"is_finalcorner==1&order_rate>=40&order_rate<=75&lane_type==0"}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900371":{"alternatives":[{"baseDuration":30000,"condition":"temptation_count==0&order>=3&is_finalcorner==1&corner==0&order_rate_in80_continue==1&order_rate_out40_continue==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"temptation_count==0&order>=3&is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900381":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&distance_rate<=65&order>=2&order_rate<=40&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900391":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900401":{"alternatives":[{"baseDuration":36000,"condition":"distance_rate>=50&order_rate>=40&order_rate<=70&is_overtake==1","durationScaling":1,"effects":[{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900411":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&order<=3&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900421":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=201&remain_distance>=199&distance_diff_top<=5&order>=2","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"remain_distance<=201&remain_distance>=199&distance_diff_top<=10&order>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900431":{"alternatives":[{"baseDuration":30000,"condition":"compete_fight_count>0&ground_type==2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":30000,"condition":"compete_fight_count>0","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900441":{"alternatives":[{"baseDuration":36000,"condition":"remain_distance<=300","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"order_rate_out50_continue==1&temptation_count==0&is_finalcorner==1"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900451":{"alternatives":[{"baseDuration":0,"condition":"phase_random==1&order>=2&order_rate<=40","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"900461":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&corner==0&order<=2&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900471":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&remain_distance<=401&remain_distance>=399&order_rate<=40&grade==100&popularity<=3","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"phase>=2&remain_distance<=401&remain_distance>=399&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900481":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&order_rate<=40&overtake_target_time>=1@is_finalcorner==1&corner==0&order_rate<=40&is_overtake==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900491":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=400&order_rate>=30&order_rate<=50&popularity>=4","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_overtake==1"},{"baseDuration":30000,"condition":"remain_distance<=400&order_rate>=30&order_rate<=50&popularity<4","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_overtake==1"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900501":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&order_rate>=40&order_rate<=75&is_overtake==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900511":{"alternatives":[{"baseDuration":24000,"condition":"phase>=2&is_finalcorner_laterhalf==1&order>=3&order_rate<=40@phase>=2&is_finalcorner==1&corner==0&order>=3&order_rate<=40","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":"phase==1&blocked_side_continuetime>=2&corner!=0"}],"rarity":1,"tags":[403],"wisdomCheck":1},"900521":{"alternatives":[{"baseDuration":0,"condition":"is_finalcorner==1&corner!=0&order_rate>50&near_count>=1","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"900531":{"alternatives":[{"baseDuration":12000,"condition":"phase>=2&order_rate>=50&is_finalcorner==1&bashin_diff_infront<=1","durationScaling":4,"effects":[{"modifier":500,"scaling":1,"target":1,"type":31},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900561":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&order>=3&blocked_front==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900571":{"alternatives":[{"baseDuration":36000,"condition":"distance_type==3&phase_laterhalf_random==1&order_rate>50@distance_type==4&phase_laterhalf_random==1&order_rate>50","durationScaling":1,"effects":[{"modifier":500,"scaling":19,"target":1,"type":27}],"precondition":""},{"baseDuration":36000,"condition":"distance_type==1&phase_laterhalf_random==1&order_rate>50@distance_type==2&phase_laterhalf_random==1&order_rate>50","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900581":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900591":{"alternatives":[{"baseDuration":24000,"condition":"phase>=2&corner!=0&is_finalcorner==0&temptation_count==0&order_rate>=50&order_rate<=70@phase==1&corner!=0&is_finalcorner==1&temptation_count==0&order_rate>=50&order_rate<=70","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"900601":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&order==3&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900611":{"alternatives":[{"baseDuration":30000,"condition":"temptation_count==0&remain_distance<=201&remain_distance>=199&order>=4&order_rate<=70","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900621":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&phase==1&order>=3&order_rate<=70","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9},{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,402],"wisdomCheck":1},"900641":{"alternatives":[{"baseDuration":36000,"condition":"distance_rate>=50&order_rate_in20_continue==1","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9},{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,402],"wisdomCheck":1},"900651":{"alternatives":[{"baseDuration":36000,"condition":"distance_type==1&phase_laterhalf_random==1&order_rate<=50@distance_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"distance_type==3&phase_laterhalf_random==1&order_rate<=50@distance_type==4&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900661":{"alternatives":[{"baseDuration":104000,"condition":"distance_rate>=34&distance_rate<=36&order==1&bashin_diff_behind>=1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":5000000,"condition":"phase==3&is_activate_other_skill_detail==1","durationScaling":1,"effects":[{"modifier":-500,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900671":{"alternatives":[{"baseDuration":30000,"condition":"is_last_straight_onetime==1&order>=2&order<=5&distance_diff_top<=5","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"is_last_straight_onetime==1&order>=2&order<=5&distance_diff_top>5","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900681":{"alternatives":[{"baseDuration":30000,"condition":"phase==2&straight_front_type==2&order<=2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":30000,"condition":"distance_rate>=50&corner==3&order<=2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900691":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=300&order_rate<=40&bashin_diff_infront<=1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900711":{"alternatives":[{"baseDuration":24000,"condition":"is_finalcorner==1&corner==0&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27},{"modifier":-100,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900721":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=300&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&change_order_onetime<0"}],"rarity":1,"tags":[401],"wisdomCheck":1},"900741":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&order_rate>=40&order_rate<=80","durationScaling":3,"effects":[{"modifier":350,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900781":{"alternatives":[{"baseDuration":48000,"condition":"is_finalcorner_laterhalf==1&distance_diff_rate<=50&order==2","durationScaling":1,"effects":[{"modifier":700,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=50&order_rate_out20_continue==1"},{"baseDuration":48000,"condition":"is_finalcorner_laterhalf==1&distance_diff_rate<=50","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=50&order_rate_out20_continue==1"}],"rarity":1,"tags":[403],"wisdomCheck":1},"900871":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=400&order<=2&overtake_target_time>=1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"900981":{"alternatives":[{"baseDuration":30000,"condition":"phase_laterhalf_random==1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"900991":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&order_rate<=40&order_rate>=30&ground_type==2","durationScaling":1,"effects":[{"modifier":700,"scaling":1,"target":1,"type":31}],"precondition":"phase==1&blocked_side_continuetime>=2&corner!=0"}],"rarity":1,"tags":[403,502],"wisdomCheck":1},"901001":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance>=299&remain_distance<=301&order_rate>=20&order_rate<=40&distance_diff_top<=5&ground_type==2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":22}],"precondition":""},{"baseDuration":30000,"condition":"remain_distance>=299&remain_distance<=301&order_rate>=20&order_rate<=40","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910011":{"alternatives":[{"baseDuration":0,"condition":"phase==1&order>=2&order_rate<=70&activate_count_middle>=2","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"910031":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&is_overtake==1&order<=5&order_rate<=50&overtake_target_no_order_up_time>=2"}],"rarity":1,"tags":[401],"wisdomCheck":1},"910041":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&activate_count_heal>=1&order<=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910051":{"alternatives":[{"baseDuration":24000,"condition":"is_finalcorner==1&change_order_onetime<0&order_rate<=40","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910061":{"alternatives":[{"baseDuration":30000,"condition":"activate_count_heal>=3&distance_rate>=50","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31},{"modifier":50,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[401,402,403],"wisdomCheck":1},"910071":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":27},{"modifier":10000,"scaling":1,"target":1,"type":37}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910081":{"alternatives":[{"baseDuration":30000,"condition":"slope==0@slope==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":"phase>=1&slope==2&order_rate>=50&order_rate<=80&track_id==10006"},{"baseDuration":24000,"condition":"slope==0@slope==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=1&slope==2&order_rate>=50&order_rate<=80"}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910091":{"alternatives":[{"baseDuration":36000,"condition":"distance_rate>=50&corner==0&order==1&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":36000,"condition":"distance_rate>=50&corner==0&order<=2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910101":{"alternatives":[{"baseDuration":30000,"condition":"distance_diff_top<=5&order>=2&order_rate<=40&remain_distance<=201&remain_distance>=199","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":22}],"precondition":""},{"baseDuration":30000,"condition":"order>=2&order_rate<=40&remain_distance<=201&remain_distance>=199","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910111":{"alternatives":[{"baseDuration":0,"condition":"phase==1&change_order_onetime>0&order_rate>=40","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[402],"wisdomCheck":1},"910131":{"alternatives":[{"baseDuration":36000,"condition":"phase>=2&is_finalcorner==1&order<=4&overtake_target_time>=1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910141":{"alternatives":[{"baseDuration":24000,"condition":"is_finalcorner==1&corner!=0&is_overtake==1&order>=4&order_rate<=75","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"910151":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=401&remain_distance>=399&order_rate<=40&activate_count_all>=7","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":30000,"condition":"remain_distance<=401&remain_distance>=399&order_rate<=40&activate_count_all<=6","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910161":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&is_finalcorner_laterhalf==1&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910171":{"alternatives":[{"baseDuration":36000,"condition":"is_finalcorner==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&order_rate<=50&overtake_target_time>=2"}],"rarity":1,"tags":[401],"wisdomCheck":1},"910181":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&order>=3&order_rate<=50&is_overtake==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910191":{"alternatives":[{"baseDuration":30000,"condition":"near_count>=3&phase==1&corner!=0&order_rate>=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910201":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&corner==0&order<=2&straight_front_type==2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":700,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":30000,"condition":"phase>=2&corner==0&order<=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910211":{"alternatives":[{"baseDuration":36000,"condition":"activate_count_middle>=2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":250,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910221":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance>=401&phase>=2&is_finalcorner==1&order_rate>=20&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":30000,"condition":"phase>=2&is_finalcorner==1&order_rate>=20&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910231":{"alternatives":[{"baseDuration":30000,"condition":"order_rate_in50_continue==1&phase==1&distance_rate>=50&order>=2&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910241":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&order_rate<=40&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""},{"baseDuration":24000,"condition":"is_finalcorner==1&order_rate>=50&order_rate<=80&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910261":{"alternatives":[{"baseDuration":30000,"condition":"order<=4&phase==1&corner!=0&bashin_diff_behind<=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":35,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[401,402],"wisdomCheck":1},"910271":{"alternatives":[{"baseDuration":24000,"condition":"distance_rate>=60&slope==2&phase==1&order>=2&distance_diff_top<=10&distance_type==3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""},{"baseDuration":24000,"condition":"distance_rate>=60&slope==2&phase==1&order>=2&distance_diff_top<=10&distance_type!=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910301":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&order>=2&order_rate<=50","durationScaling":1,"effects":[{"modifier":150,"scaling":1,"target":1,"type":9},{"modifier":-25,"scaling":1,"target":9,"type":9},{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,402,406],"wisdomCheck":1},"910311":{"alternatives":[{"baseDuration":36000,"condition":"phase_firsthalf_random==1&order_rate<=30","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":50,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[401,402],"wisdomCheck":1},"910341":{"alternatives":[{"baseDuration":30000,"condition":"is_last_straight_onetime==1","durationScaling":1,"effects":[{"modifier":1500,"scaling":11,"target":1,"type":27}],"precondition":"phase>=2&corner!=0&order_rate>=60&is_overtake==1"}],"rarity":1,"tags":[401],"wisdomCheck":1},"910351":{"alternatives":[{"baseDuration":36000,"condition":"is_lastspurt==1&is_finalcorner==1&corner==0&order_rate>=40","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910371":{"alternatives":[{"baseDuration":36000,"condition":"change_order_up_finalcorner_after>=2&is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910381":{"alternatives":[{"baseDuration":30000,"condition":"remain_distance<=350&order_rate<=40&order_rate>=20&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910401":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner!=0&order_rate>=30&order_rate<=70&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910451":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&order<=4&bashin_diff_infront<=1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[401,403],"wisdomCheck":1},"910461":{"alternatives":[{"baseDuration":36000,"condition":"distance_rate>=40&distance_rate<=50&distance_diff_rate<=10&ground_type==2","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27},{"modifier":50,"scaling":1,"target":1,"type":9}],"precondition":""},{"baseDuration":36000,"condition":"distance_rate>=40&distance_rate<=50&distance_diff_rate<=10","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401,402],"wisdomCheck":1},"910501":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&is_finalcorner_laterhalf==1&order_rate<=75&order_rate>=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910521":{"alternatives":[{"baseDuration":30000,"condition":"is_finalcorner==1&corner!=0&distance_diff_top>=7","durationScaling":2,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910561":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&order_rate>=40&overtake_target_time>=2","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910581":{"alternatives":[{"baseDuration":30000,"condition":"is_last_straight_onetime==1&order_rate<=40","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":-250,"scaling":1,"target":9,"type":21},{"modifier":-250,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":1,"tags":[401,406],"wisdomCheck":1},"910591":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=60&slope==2&phase==1&order_rate>=40&order_rate<=80&remain_distance>=500","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"910601":{"alternatives":[{"baseDuration":36000,"condition":"is_finalcorner==1&corner==0&order_rate>=40&order_rate<=70&popularity>=4","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&change_order_onetime<0"},{"baseDuration":30000,"condition":"is_finalcorner==1&corner==0&order_rate>=40&order_rate<=70&popularity<4","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":"is_finalcorner==1&change_order_onetime<0"}],"rarity":1,"tags":[401],"wisdomCheck":1},"910611":{"alternatives":[{"baseDuration":24000,"condition":"is_finalcorner==1&corner==0","durationScaling":1,"effects":[{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":"distance_rate>=50&order_rate_out70_continue==1&temptation_count==0"}],"rarity":1,"tags":[403],"wisdomCheck":1},"910671":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=40&distance_rate<=50&order_rate>=40&order_rate<=80","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":27},{"modifier":50,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":1,"tags":[401,402],"wisdomCheck":1},"910681":{"alternatives":[{"baseDuration":24000,"condition":"phase>=2&corner!=0&remain_distance>=600&order<=3","durationScaling":1,"effects":[{"modifier":1500,"scaling":1,"target":1,"type":22},{"modifier":500,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":1,"tags":[403],"wisdomCheck":1},"920011":{"alternatives":[{"baseDuration":30000,"condition":"phase>=2&is_finalcorner==1&corner!=0&is_activate_any_skill==1","durationScaling":1,"effects":[{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":"track_id==10005"},{"baseDuration":30000,"condition":"phase>=2&is_finalcorner==1&corner!=0&is_activate_any_skill==1","durationScaling":1,"effects":[{"modifier":500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"920131":{"alternatives":[{"baseDuration":30000,"condition":"distance_rate>=50&order_rate<=40","durationScaling":3,"effects":[{"modifier":350,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":1,"tags":[401],"wisdomCheck":1},"100101111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401,402],"wisdomCheck":1},"100101211":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_firsthalf_random==3","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[303,401],"wisdomCheck":1},"100102111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,302,401],"wisdomCheck":1},"100102211":{"alternatives":[{"baseDuration":40000,"condition":"phase==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401],"wisdomCheck":1},"100103111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase==2&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[204,303,401,402,403],"wisdomCheck":1},"100103211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&is_finalcorner_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,303,401],"wisdomCheck":1},"100201111":{"alternatives":[{"baseDuration":30000,"condition":"always==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":10},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[301,403,407],"wisdomCheck":1},"100201211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&is_finalcorner_random==1&order==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[101,303,403],"wisdomCheck":1},"100301111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&is_move_lane==1@running_style==2&is_move_lane==2","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,401,403],"wisdomCheck":1},"100301211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_random==1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":3000,"scaling":1,"target":1,"type":31},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,302,401,403],"wisdomCheck":1},"100302111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401,402],"wisdomCheck":1},"100302211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_move_lane==1&accumulatetime>=10@distance_type==3&is_move_lane==2&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,401,402],"wisdomCheck":1},"100401111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,302,401],"wisdomCheck":1},"100401211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&distance_rate>=50&order==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,401],"wisdomCheck":1},"100402111":{"alternatives":[{"baseDuration":0,"condition":"running_style==1&slope==1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[101,402],"wisdomCheck":1},"100402211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,301,401],"wisdomCheck":1},"100501111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,401],"wisdomCheck":1},"100501211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401,402],"wisdomCheck":1},"100502111":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&order_rate<=50&temptation_opponent_count_behind>=1","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":20,"type":9},{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,406],"wisdomCheck":1},"100502211":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&is_finalcorner_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,303,401],"wisdomCheck":1},"100601111":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_random==1","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,302,402],"wisdomCheck":1},"100601211":{"alternatives":[{"baseDuration":30000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[402,403],"wisdomCheck":1},"100602111":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_random==1","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,302,402],"wisdomCheck":1},"100602211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&is_finalcorner==1&corner!=0&lane_type==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[204,303,401,402],"wisdomCheck":1},"100701111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&is_move_lane==1@running_style==4&is_move_lane==2","durationScaling":1,"effects":[{"modifier":100000,"scaling":1,"target":1,"type":8},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[104,402,405],"wisdomCheck":1},"100701211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&slope==2&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[104,401,402],"wisdomCheck":1},"100702111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==4&is_finalcorner==1&corner!=0&lane_type==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,303,401],"wisdomCheck":1},"100702211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,302,401],"wisdomCheck":1},"100801111":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&corner==0","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,402],"wisdomCheck":1},"100801211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[202,303,403],"wisdomCheck":1},"100802111":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=1&is_lastspurt==1&hp_per>=1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":250,"scaling":1,"target":1,"type":28},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[303,402,403],"wisdomCheck":1},"100802211":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&is_finalcorner==1&corner==0&order>=2&distance_diff_top<=10","durationScaling":1,"effects":[{"modifier":5500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,303,401],"wisdomCheck":1},"100901111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[203,302,401,402],"wisdomCheck":1},"100901211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401,402],"wisdomCheck":1},"100902111":{"alternatives":[{"baseDuration":0,"condition":"running_style==1&slope==1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[101,402],"wisdomCheck":1},"100902211":{"alternatives":[{"baseDuration":24000,"condition":"running_style==1&is_finalcorner==1&corner==0&order==1&bashin_diff_behind<=1","durationScaling":1,"effects":[{"modifier":5500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[101,303,401],"wisdomCheck":1},"101001111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,302,401],"wisdomCheck":1},"101001211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&accumulatetime>=5&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,301,401],"wisdomCheck":1},"101002111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&accumulatetime>=5&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,301,401],"wisdomCheck":1},"101002211":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&phase_firsthalf_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[102,303,403,405],"wisdomCheck":1},"101101111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,303,401],"wisdomCheck":1},"101101211":{"alternatives":[{"baseDuration":18000,"condition":"running_style==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[103,303,403,405],"wisdomCheck":1},"101102111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401,402],"wisdomCheck":1},"101102211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,302,401,402],"wisdomCheck":1},"101201111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_finalcorner==1&corner!=0&is_overtake==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[203,303,401,403],"wisdomCheck":1},"101201211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_firsthalf_random==3&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&distance_diff_rate>=50"}],"rarity":6,"tags":[104,303,401],"wisdomCheck":1},"101301111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401],"wisdomCheck":1},"101301211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,301,401,402],"wisdomCheck":1},"101302111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401,402],"wisdomCheck":1},"101302211":{"alternatives":[{"baseDuration":30000,"condition":"straight_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[401],"wisdomCheck":1},"101303111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==4&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401],"wisdomCheck":1},"101303211":{"alternatives":[{"baseDuration":0,"condition":"is_badstart==0&running_style==2&distance_type==4&phase_firsthalf_random==1","durationScaling":1,"effects":[{"modifier":950,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,204,302,402],"wisdomCheck":1},"101401111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==0","durationScaling":1,"effects":[{"modifier":150000,"scaling":1,"target":1,"type":8},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,301,401,405],"wisdomCheck":1},"101401211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,301,401,402],"wisdomCheck":1},"101402111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[202,303,403],"wisdomCheck":1},"101402211":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&is_finalcorner==1&corner!=0&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,303,401],"wisdomCheck":1},"101501111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&is_finalcorner_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,303,401],"wisdomCheck":1},"101501211":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,302,401],"wisdomCheck":1},"101502111":{"alternatives":[{"baseDuration":0,"condition":"corner_random==1@corner_random==2@corner_random==3@corner_random==4","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[402],"wisdomCheck":1},"101502211":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==4&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401],"wisdomCheck":1},"101601111":{"alternatives":[{"baseDuration":30000,"condition":"straight_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[401],"wisdomCheck":1},"101601211":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_firsthalf_random==3","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[303,401],"wisdomCheck":1},"101602111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&distance_rate>=50&is_overtake==1@running_style==3&distance_rate>=50&is_overtake==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,103,401],"wisdomCheck":1},"101602211":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==4&running_style==2&phase==2","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":"distance_diff_top<=10&distance_rate>=60&phase==1"}],"rarity":6,"tags":[102,204,303,403],"wisdomCheck":1},"101701111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[203,303,403],"wisdomCheck":1},"101701211":{"alternatives":[{"baseDuration":40000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[401],"wisdomCheck":1},"101702111":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,301,402],"wisdomCheck":1},"101702211":{"alternatives":[{"baseDuration":-1,"condition":"season==3","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":6,"tags":[401,403,603],"wisdomCheck":0},"101801111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,303,401],"wisdomCheck":1},"101801211":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[303,403],"wisdomCheck":1},"101802111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==2&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,401],"wisdomCheck":1},"101802211":{"alternatives":[{"baseDuration":30000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[403],"wisdomCheck":1},"101901111":{"alternatives":[{"baseDuration":30000,"condition":"near_count>=3&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[401,402],"wisdomCheck":1},"101901211":{"alternatives":[{"baseDuration":40000,"condition":"ground_type==2&phase_random==2","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[303,403,502],"wisdomCheck":1},"101902111":{"alternatives":[{"baseDuration":18000,"condition":"phase==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[302,401,402],"wisdomCheck":1},"101902211":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[302,401,402,502],"wisdomCheck":1},"102001111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==4&phase_random==1&bashin_diff_behind>=1&order==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401],"wisdomCheck":1},"102001211":{"alternatives":[{"baseDuration":40000,"condition":"running_style==1&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[101,302,401],"wisdomCheck":1},"102002111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[101,302,401,402],"wisdomCheck":1},"102002211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase<=1&change_order_onetime>0&accumulatetime>=5@running_style==1&phase<=1&blocked_side_continuetime>=2&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[101,301,302,401,402],"wisdomCheck":1},"102101111":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,302,401],"wisdomCheck":1},"102101211":{"alternatives":[{"baseDuration":30000,"condition":"activate_count_middle>=3","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401],"wisdomCheck":1},"102102111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,302,401],"wisdomCheck":1},"102102211":{"alternatives":[{"baseDuration":18000,"condition":"phase==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401],"wisdomCheck":1},"102201111":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&is_finalcorner_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,303,401,402],"wisdomCheck":1},"102201211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&down_slope_random==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[102,403],"wisdomCheck":1},"102202111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,302,401],"wisdomCheck":1},"102202211":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&phase_firsthalf_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[102,303,403,405],"wisdomCheck":1},"102301111":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,301,402],"wisdomCheck":1},"102301211":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&phase_random==1","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[204,302,402],"wisdomCheck":1},"102302111":{"alternatives":[{"baseDuration":0,"condition":"distance_type==4&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[204,402],"wisdomCheck":1},"102302211":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_firsthalf_random==3","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[303,401],"wisdomCheck":1},"102401111":{"alternatives":[{"baseDuration":0,"condition":"phase==1&corner==0","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[302,402],"wisdomCheck":1},"102401211":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=1&is_lastspurt==1&hp_per>=1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":250,"scaling":1,"target":1,"type":28},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[303,402,403],"wisdomCheck":1},"102402111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase==1&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":9,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,302,401,406],"wisdomCheck":1},"102402211":{"alternatives":[{"baseDuration":0,"condition":"corner_random==1@corner_random==2@corner_random==3@corner_random==4","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[402],"wisdomCheck":1},"102501111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,302,401,402],"wisdomCheck":1},"102501211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1&order>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":9,"type":9},{"modifier":350,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401,406],"wisdomCheck":1},"102601111":{"alternatives":[{"baseDuration":12000,"condition":"running_style==1&phase==0","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[101,301,403],"wisdomCheck":1},"102601211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,302,401,402],"wisdomCheck":1},"102602111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[101,302,401,402],"wisdomCheck":1},"102602211":{"alternatives":[{"baseDuration":-1,"condition":"always==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":10},{"modifier":100000,"scaling":1,"target":1,"type":32}],"precondition":""}],"rarity":6,"tags":[301,401,402,403,404,405,407],"wisdomCheck":1},"102701111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,302,401],"wisdomCheck":1},"102701211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&is_finalcorner==1&corner!=0&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,303,401],"wisdomCheck":1},"102702111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&down_slope_random==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[102,403],"wisdomCheck":1},"102702211":{"alternatives":[{"baseDuration":24000,"condition":"down_slope_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[401],"wisdomCheck":1},"102801111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==1&phase_random==1","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":3000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[201,302,401,403],"wisdomCheck":1},"102801211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401,402],"wisdomCheck":1},"102901111":{"alternatives":[{"baseDuration":40000,"condition":"infront_near_lane_time>=1&is_lastspurt==1&hp_per>=1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":250,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":6,"tags":[303,403],"wisdomCheck":1},"102901211":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&down_slope_random==1","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[102,403],"wisdomCheck":1},"103001111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&down_slope_random==1","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[102,403],"wisdomCheck":1},"103001211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401,402],"wisdomCheck":1},"103002111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,301,401,402],"wisdomCheck":1},"103002211":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&order_rate<=50&temptation_opponent_count_behind>=1","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":20,"type":9},{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,406],"wisdomCheck":1},"103101111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&slope==1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[101,401,402],"wisdomCheck":1},"103101211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_random==1&order<=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":-1500,"scaling":1,"target":10,"type":21}],"precondition":""}],"rarity":6,"tags":[203,302,401,406],"wisdomCheck":1},"103102111":{"alternatives":[{"baseDuration":-1,"condition":"always==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":10},{"modifier":100000,"scaling":1,"target":1,"type":32}],"precondition":""}],"rarity":6,"tags":[301,401,402,403,404,405,407],"wisdomCheck":1},"103102211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==1&all_corner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[101,401,403],"wisdomCheck":1},"103201111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&phase_random==2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,303,401],"wisdomCheck":1},"103201211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401,402],"wisdomCheck":1},"103301111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&infront_near_lane_time>=1&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[104,401,402],"wisdomCheck":1},"103301211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_firsthalf_random==3&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":"phase>=2&distance_diff_rate>=50"}],"rarity":6,"tags":[104,303,401],"wisdomCheck":1},"103401111":{"alternatives":[{"baseDuration":30000,"condition":"activate_count_middle>=3","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401],"wisdomCheck":1},"103401211":{"alternatives":[{"baseDuration":18000,"condition":"ground_type==2&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9},{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,402,502],"wisdomCheck":1},"103402111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&is_finalcorner==1&corner!=0&lane_type==0","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,303,401],"wisdomCheck":1},"103402211":{"alternatives":[{"baseDuration":9000,"condition":"running_style==4&is_lastspurt==1&corner==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[104,303,403,405],"wisdomCheck":1},"103501111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,401,403],"wisdomCheck":1},"103501211":{"alternatives":[{"baseDuration":24000,"condition":"running_style==3&phase_random==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[103,302,401,402],"wisdomCheck":1},"103502111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&up_slope_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,401],"wisdomCheck":1},"103502211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&is_lastspurt==1&corner==0&order_rate>=20&order_rate<=60","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,303,401],"wisdomCheck":1},"103601111":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==3&phase_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[203,302,401,402],"wisdomCheck":1},"103601211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[104,401,403],"wisdomCheck":1},"103701111":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==2","durationScaling":1,"effects":[{"modifier":350,"scaling":1,"target":1,"type":28},{"modifier":2500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[303,403],"wisdomCheck":1},"103701211":{"alternatives":[{"baseDuration":24000,"condition":"is_lastspurt==1&phase_firsthalf_random==3","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[303,401],"wisdomCheck":1},"103702111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_random==2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[203,303,403],"wisdomCheck":1},"103702211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&straight_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,401],"wisdomCheck":1},"103801111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":-50000,"scaling":1,"target":10,"type":8},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[102,303,403,406],"wisdomCheck":1},"103801211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==0&order_rate<=50&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":10,"type":21},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[201,301,401,406],"wisdomCheck":1},"103802111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==0&order_rate<=50&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":10,"type":21},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[201,301,401,406],"wisdomCheck":1},"103802211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[201,303,403,405],"wisdomCheck":1},"103901111":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=1&is_lastspurt==1&hp_per>=1","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31},{"modifier":250,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":6,"tags":[303,403],"wisdomCheck":1},"103901211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&is_finalcorner==1&corner!=0&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[103,303,401,403],"wisdomCheck":1},"104001111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_laterhalf_random==0&order_rate>50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":-2000,"scaling":1,"target":9,"type":21},{"modifier":2500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,301,401,402,406],"wisdomCheck":1},"104001211":{"alternatives":[{"baseDuration":18000,"condition":"running_style==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[103,303,403,405],"wisdomCheck":1},"104002111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==2&phase_random==0&order_rate>50&accumulatetime>=3","durationScaling":1,"effects":[{"modifier":-3000,"scaling":1,"target":9,"type":31},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[202,301,402,406],"wisdomCheck":1},"104002211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_laterhalf_random==0&order_rate>=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,301,401,402],"wisdomCheck":1},"104101111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase_random==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[201,303,401,403],"wisdomCheck":1},"104101211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&phase==1&bashin_diff_behind>=3&order==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[201,302,401],"wisdomCheck":1},"104201111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==1&straight_random==1@distance_type==2&straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[201,202,401,403],"wisdomCheck":1},"104201211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==2&is_overtake==1&accumulatetime>=5@distance_type==1&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[201,202,401],"wisdomCheck":1},"104301111":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==3&order_rate<=50&is_lastspurt==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[303,401,502],"wisdomCheck":1},"104301211":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&ground_condition==3@ground_type==2&ground_condition==4","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":6,"tags":[401,403,502,601,610],"wisdomCheck":0},"104401111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&slope==2&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[104,401,402],"wisdomCheck":1},"104401211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_random==2&order>=2","durationScaling":1,"effects":[{"modifier":-2500,"scaling":1,"target":4,"type":21},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[104,303,403,406],"wisdomCheck":1},"104501111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,303,401],"wisdomCheck":1},"104501211":{"alternatives":[{"baseDuration":0,"condition":"corner_random==1@corner_random==2@corner_random==3@corner_random==4","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[402],"wisdomCheck":1},"104502111":{"alternatives":[{"baseDuration":24000,"condition":"all_corner_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[401,402],"wisdomCheck":1},"104502211":{"alternatives":[{"baseDuration":0,"condition":"distance_type==3&phase==1&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":9,"type":9},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[203,302,402,406],"wisdomCheck":1},"104601111":{"alternatives":[{"baseDuration":40000,"condition":"phase_random==0","durationScaling":1,"effects":[{"modifier":450,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":6,"tags":[301,403],"wisdomCheck":1},"104601211":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase==1&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[302,401,402,502],"wisdomCheck":1},"104602111":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase==1&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[302,401,402,502],"wisdomCheck":1},"104602211":{"alternatives":[{"baseDuration":30000,"condition":"ground_type==2&phase_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[303,403,502],"wisdomCheck":1},"104701111":{"alternatives":[{"baseDuration":0,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,302,402],"wisdomCheck":1},"104701211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&all_corner_random==1@distance_type==4&all_corner_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,204,401],"wisdomCheck":1},"104801111":{"alternatives":[{"baseDuration":18000,"condition":"running_style==3&phase_firsthalf_random==2@running_style==2&phase_firsthalf_random==2","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,103,303,402,403],"wisdomCheck":1},"104801211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1@running_style==3&phase_random==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,103,302,401,402],"wisdomCheck":1},"104901111":{"alternatives":[{"baseDuration":18000,"condition":"distance_rate_after_random==50","durationScaling":1,"effects":[{"modifier":5500,"scaling":1,"target":1,"type":27},{"modifier":-10000,"scaling":8,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[401],"wisdomCheck":1},"104901211":{"alternatives":[{"baseDuration":-1,"condition":"popularity<=3&random_lot==30","durationScaling":1,"effects":[{"modifier":1000000,"scaling":1,"target":1,"type":1},{"modifier":1000000,"scaling":1,"target":1,"type":3},{"modifier":1000000,"scaling":1,"target":1,"type":4}],"precondition":""},{"baseDuration":-1,"condition":"popularity>=4&random_lot==60","durationScaling":1,"effects":[{"modifier":1000000,"scaling":1,"target":1,"type":1},{"modifier":1000000,"scaling":1,"target":1,"type":3},{"modifier":1000000,"scaling":1,"target":1,"type":4}],"precondition":""}],"rarity":6,"tags":[401,403,404,611],"wisdomCheck":0},"105001111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==4&phase_random==1&distance_diff_rate>=75","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[104,302,401,402],"wisdomCheck":1},"105001211":{"alternatives":[{"baseDuration":9000,"condition":"running_style==4&is_lastspurt==1&corner==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[104,303,403,405],"wisdomCheck":1},"105002111":{"alternatives":[{"baseDuration":40000,"condition":"phase_random==1&running_style==4&order_rate>=75","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":6,"tags":[104,302,401,403],"wisdomCheck":1},"105002211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[203,303,403],"wisdomCheck":1},"105101111":{"alternatives":[{"baseDuration":30000,"condition":"straight_random==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[401,402],"wisdomCheck":1},"105101211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&down_slope_random==1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[102,403],"wisdomCheck":1},"105201111":{"alternatives":[{"baseDuration":20000,"condition":"phase<=1&accumulatetime>=5&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9},{"modifier":350,"scaling":1,"target":1,"type":28}],"precondition":""}],"rarity":6,"tags":[301,302,402,403],"wisdomCheck":1},"105201211":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&change_order_onetime>0","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,402],"wisdomCheck":1},"105202111":{"alternatives":[{"baseDuration":30000,"condition":"phase_random==0","durationScaling":1,"effects":[{"modifier":450,"scaling":1,"target":1,"type":28},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[301,401,403],"wisdomCheck":1},"105202211":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3000,"scaling":1,"target":1,"type":31},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,401,403],"wisdomCheck":1},"105301111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&is_finalcorner==1&corner!=0&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[103,303,401,403],"wisdomCheck":1},"105301211":{"alternatives":[{"baseDuration":18000,"condition":"distance_type==2&is_finalcorner_random==1&order_rate>=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[202,303,401,403],"wisdomCheck":1},"105601111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==4&phase_random==2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,303,401],"wisdomCheck":1},"105601211":{"alternatives":[{"baseDuration":-1,"condition":"post_number==7","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":2},{"modifier":800000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":6,"tags":[401,402,403,609],"wisdomCheck":1},"105602111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==4&phase==2&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[204,303,401,403],"wisdomCheck":1},"105602211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==4&is_finalcorner==1&corner!=0&lane_type==0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,303,401],"wisdomCheck":1},"105701111":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&corner_random==3&order_rate>=50@distance_type==4&corner_random==3&order_rate>=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[203,204,403],"wisdomCheck":1},"105701211":{"alternatives":[{"baseDuration":9000,"condition":"running_style==4&is_lastspurt==1&corner==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":50000,"scaling":1,"target":1,"type":8}],"precondition":""}],"rarity":6,"tags":[104,303,403,405],"wisdomCheck":1},"105801111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&is_finalcorner_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,303,401],"wisdomCheck":1},"105801211":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&change_order_onetime>0","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,402],"wisdomCheck":1},"105802111":{"alternatives":[{"baseDuration":18000,"condition":"running_style==2&phase_firsthalf_random==2&order_rate<=50","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[102,303,402,403],"wisdomCheck":1},"105802211":{"alternatives":[{"baseDuration":30000,"condition":"corner_random==1@corner_random==2@corner_random==3@corner_random==4","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[401,402],"wisdomCheck":1},"105901111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":-300,"scaling":1,"target":4,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":22}],"precondition":""}],"rarity":6,"tags":[103,303,403,406],"wisdomCheck":1},"105901211":{"alternatives":[{"baseDuration":-1,"condition":"track_id==10008","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":2},{"modifier":800000,"scaling":1,"target":1,"type":5},{"modifier":800000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":6,"tags":[401,402,405,604],"wisdomCheck":0},"105902111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&distance_rate_after_random==50&order_rate>=30&order_rate<=80","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[103,401,403],"wisdomCheck":1},"105902211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_firsthalf_random==2&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[203,303,403],"wisdomCheck":1},"106001111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase>=2&blocked_front_continuetime>=1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[203,303,403],"wisdomCheck":1},"106001211":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&phase_random==2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,303,401],"wisdomCheck":1},"106002111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==3&phase_random==2","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,303,401],"wisdomCheck":1},"106002211":{"alternatives":[{"baseDuration":30000,"condition":"infront_near_lane_time>=1&is_lastspurt==1&hp_per>=1","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":250,"scaling":1,"target":1,"type":28},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[303,402,403],"wisdomCheck":1},"106101111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==1&phase_random==2&order_rate>50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[201,303,401,403],"wisdomCheck":1},"106101211":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_random==1","durationScaling":1,"effects":[{"modifier":150000,"scaling":1,"target":1,"type":8},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,302,401,405],"wisdomCheck":1},"106102111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==3&is_finalcorner==1&corner!=0&is_behind_in==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,303,401],"wisdomCheck":1},"106102211":{"alternatives":[{"baseDuration":-1,"condition":"season==1@season==5","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":6,"tags":[401,403,603],"wisdomCheck":0},"106201111":{"alternatives":[{"baseDuration":30000,"condition":"phase==1&is_surrounded==1","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,402],"wisdomCheck":1},"106201211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase==2&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31},{"modifier":150,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[204,303,401,402,403],"wisdomCheck":1},"106401111":{"alternatives":[{"baseDuration":40000,"condition":"behind_near_lane_time>=3&accumulatetime>=10","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[401],"wisdomCheck":1},"106401211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==4&phase_random==1&bashin_diff_behind>=1&order==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401],"wisdomCheck":1},"106501111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,302,401],"wisdomCheck":1},"106501211":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,302,401],"wisdomCheck":1},"106601111":{"alternatives":[{"baseDuration":27000,"condition":"phase_firsthalf_random==1&running_style==1","durationScaling":1,"effects":[{"modifier":5500,"scaling":1,"target":1,"type":27},{"modifier":-400,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[101,302,401],"wisdomCheck":1},"106601211":{"alternatives":[{"baseDuration":12000,"condition":"running_style==1&phase==0","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[101,301,403],"wisdomCheck":1},"106701111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==3&phase_laterhalf_random==0&order_rate>=40","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[103,301,401,402],"wisdomCheck":1},"106701211":{"alternatives":[{"baseDuration":-1,"condition":"rotation==1","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":6,"tags":[401,403,608],"wisdomCheck":0},"106702111":{"alternatives":[{"baseDuration":15000,"condition":"distance_type==4&running_style==3&is_lastspurt==1&order_rate>=40","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31},{"modifier":-50,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[103,204,303,403],"wisdomCheck":1},"106702211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&phase_random==1&order>=5","durationScaling":1,"effects":[{"modifier":-100,"scaling":1,"target":9,"type":9},{"modifier":350,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,302,401,402,406],"wisdomCheck":1},"106801111":{"alternatives":[{"baseDuration":12000,"condition":"running_style==1&phase==0","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[101,301,403],"wisdomCheck":1},"106801211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==4&straight_random==1","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[204,401],"wisdomCheck":1},"106802111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==1&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[101,302,401],"wisdomCheck":1},"106802211":{"alternatives":[{"baseDuration":12000,"condition":"running_style==1&phase==0","durationScaling":1,"effects":[{"modifier":5000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[101,301,403],"wisdomCheck":1},"106901111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&is_finalcorner_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,303,401],"wisdomCheck":1},"106901211":{"alternatives":[{"baseDuration":-1,"condition":"season==1@season==5","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1},{"modifier":800000,"scaling":1,"target":1,"type":3}],"precondition":""}],"rarity":6,"tags":[401,403,603],"wisdomCheck":0},"107101111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401,402],"wisdomCheck":1},"107101211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_lastspurt==1&corner==0&order_rate>=20&order_rate<=60","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[203,303,401],"wisdomCheck":1},"107201111":{"alternatives":[{"baseDuration":40000,"condition":"phase==1&change_order_onetime<0","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401],"wisdomCheck":1},"107201211":{"alternatives":[{"baseDuration":30000,"condition":"distance_type==3&is_finalcorner==1&overtake_target_time>=2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27},{"modifier":1000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[203,303,401,403],"wisdomCheck":1},"107401111":{"alternatives":[{"baseDuration":0,"condition":"phase==1&change_order_onetime>0","durationScaling":1,"effects":[{"modifier":750,"scaling":1,"target":1,"type":9}],"precondition":""}],"rarity":6,"tags":[302,402],"wisdomCheck":1},"107401211":{"alternatives":[{"baseDuration":12000,"condition":"distance_type==4&phase_firsthalf_random==1&order_rate>=40&order_rate<=80","durationScaling":1,"effects":[{"modifier":950,"scaling":1,"target":1,"type":9},{"modifier":-1500,"scaling":1,"target":1,"type":21}],"precondition":""}],"rarity":6,"tags":[204,302,402],"wisdomCheck":1},"107801111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==2&phase_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,302,401],"wisdomCheck":1},"107801211":{"alternatives":[{"baseDuration":40000,"condition":"running_style==2&order>=2&distance_diff_top<=5&distance_rate>=60&phase==1","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,302,401],"wisdomCheck":1},"108701111":{"alternatives":[{"baseDuration":40000,"condition":"running_style==1&phase==0","durationScaling":1,"effects":[{"modifier":4000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[101,301,403],"wisdomCheck":1},"108701211":{"alternatives":[{"baseDuration":24000,"condition":"distance_type==1&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27},{"modifier":2000,"scaling":1,"target":1,"type":31}],"precondition":""}],"rarity":6,"tags":[201,302,401,403],"wisdomCheck":1},"109801111":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase_laterhalf_random==1&order_rate<=50","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,502],"wisdomCheck":1},"109801211":{"alternatives":[{"baseDuration":-1,"condition":"ground_type==2&base_power>=1200","durationScaling":1,"effects":[{"modifier":1000000,"scaling":1,"target":1,"type":1}],"precondition":""},{"baseDuration":-1,"condition":"ground_type==2&base_power>=1000&base_power<1200","durationScaling":1,"effects":[{"modifier":800000,"scaling":1,"target":1,"type":1}],"precondition":""}],"rarity":6,"tags":[401,502,610,614],"wisdomCheck":0},"109901111":{"alternatives":[{"baseDuration":30000,"condition":"running_style==2&phase_laterhalf_random==0&order_rate<=50","durationScaling":1,"effects":[{"modifier":550,"scaling":1,"target":1,"type":9},{"modifier":1500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[102,301,401,402],"wisdomCheck":1},"109901211":{"alternatives":[{"baseDuration":24000,"condition":"ground_type==2&phase==1&blocked_side_continuetime>=2","durationScaling":1,"effects":[{"modifier":4500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[302,401,502],"wisdomCheck":1},"110001111":{"alternatives":[{"baseDuration":40000,"condition":"distance_type==2&is_overtake==1&accumulatetime>=5","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[202,401],"wisdomCheck":1},"110001211":{"alternatives":[{"baseDuration":40000,"condition":"ground_type==2&accumulatetime>=5&infront_near_lane_time>=3","durationScaling":1,"effects":[{"modifier":3500,"scaling":1,"target":1,"type":27}],"precondition":""}],"rarity":6,"tags":[401,502],"wisdomCheck":1}};
  var defs = {
"race": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.debuffList = void 0;
exports.courseSkills = courseSkills;
exports.skill = skill;
exports.simulate = simulate;
exports.skillGain = skillGain;
exports.debuffGain = debuffGain;
exports.baseRuns = baseRuns;
exports.skillGainVs = skillGainVs;
/**
 * Ponte entre o site e o motor de corrida do Umalator (versão Global).
 *
 * Roda a mesma corrida várias vezes, com os sorteios do jogo (chance de skill pela Wit,
 * ponto de ativação, variação de velocidade por trecho, modo descida, rushed, pace down
 * atrás de um Front Runner de referência, spot struggle e Fully Charged), e resume:
 * sobra de HP na conta do spurt, % de corridas com spurt completo, stamina necessária,
 * tempo e uma corrida típica para o gráfico.
 *
 * Baseado em uma-skill-tools / uma-tools (alpha123) e na adaptação ao Global de
 * uma-course-skill-ranker (thdabezt). GPL-3.0-or-later.
 */
const RaceSolverBuilder_1 = require("./vendor/RaceSolverBuilder");
const data_1 = require("./vendor/data");
const HpPolicy_1 = require("./vendor/HpPolicy");
const CourseData_1 = require("./vendor/CourseData");
const RaceSolver_1 = require("./vendor/RaceSolver");
const Random_1 = require("./vendor/Random");
(0, data_1.registerCourses)(COURSE_DATA);
// Debuffs recebidos: a Uma que usa o debuff não está na corrida simulada, então as condições
// sobre ela (estilo, posição, bloqueio…) saem; ficam as da pista e da fase. "Contra Fronts"
// (running_style_count_nige_otherself) vira "se esta Uma é Front". Ficam com id "x" + id.
const STYLE_OF = { nige: 1, senko: 2, sashi: 3, oikomi: 4 };
const DEBUFF_IDS = Object.keys(SKILL_DATA).filter((id) => SKILL_DATA[id].alternatives.some((a) => a.effects.some((e) => e.target !== 1 && e.modifier < 0)));
const stripCond = (c) => c &&
    c
        .split('@')
        .map((alt) => alt
        .split('&')
        .map((t) => {
        const m = /^running_style_count_(\w+?)_otherself>=1$/.exec(t);
        if (m)
            return STYLE_OF[m[1]] ? `running_style==${STYLE_OF[m[1]]}` : '';
        return /^(running_style==|order|blocked_front|bashin_diff|is_other_character|temptation_opponent)/.test(t) ? '' : t;
    })
        .filter(Boolean)
        .join('&') || 'accumulatetime>=0')
        .join('@');
for (const id of DEBUFF_IDS)
    SKILL_DATA['x' + id] = {
        ...SKILL_DATA[id],
        alternatives: SKILL_DATA[id].alternatives.map((a) => ({
            ...a,
            condition: stripCond(a.condition),
            precondition: stripCond(a.precondition),
        })),
    };
(0, data_1.registerSkills)(SKILL_DATA);
const DT = 1 / 15;
const LAST_LEG = { phase: 2, isPaceDown: false, isDownhillMode: false, isItidoriarasoi: false, isKakari: false };
const STRATEGY = {
    'Front Runner': 'Nige',
    'Pace Chaser': 'Senkou',
    'Late Surger': 'Sasi',
    'End Closer': 'Oikomi',
    Runaway: 'Oonige',
};
// posição suposta por estilo, para condições de colocação (9 corredoras, como no Umalator)
const ORDER = {
    Nige: [1, 1],
    Oonige: [1, 1],
    Senkou: [2, 4],
    Sasi: [5, 9],
    Oikomi: [5, 9],
};
const HP_COEF = { Nige: 0.95, Senkou: 0.89, Sasi: 1.0, Oikomi: 0.995, Oonige: 0.86 };
/** HP real, guardando o saldo que o próprio jogo calcula ao decidir o spurt. */
class TrackedHp {
    constructor(course, ground, rng) {
        this.balance = NaN;
        this.full = false;
        this.downhillSave = 0;
        this.w = new HpPolicy_1.GameHpPolicy(course, ground, rng);
    }
    init(h) {
        this.w.init(h);
    }
    tick(s, dt) {
        if (s.isDownhillMode)
            this.downhillSave +=
                (this.w.hpPerSecond({ ...s, isDownhillMode: false }, s.currentSpeed) - this.w.hpPerSecond(s, s.currentSpeed)) * dt;
        this.w.tick(s, dt);
    }
    remainingHp() {
        return this.w.remainingHp();
    }
    hpRatioRemaining() {
        return this.w.hpRatioRemaining();
    }
    recover(m) {
        this.w.recover(m);
    }
    getLastSpurtPair(s, max, bts2) {
        const d = this.w.distance;
        const secs = (d - CourseData_1.CourseHelpers.phaseStart(d, 2) - 60) / max;
        this.balance = this.w.hp - this.w.hpPerSecond(LAST_LEG, max) * secs;
        this.full = this.balance >= 0;
        return this.w.getLastSpurtPair(s, max, bts2);
    }
}
/** Conta o HP que a corrida pede (com o spurt inteiro), a partir de zero. */
class RequiredHp {
    constructor(course, ground, rng) {
        this.w = new HpPolicy_1.GameHpPolicy(course, ground, rng);
    }
    get used() {
        return -this.w.hp;
    }
    init(h) {
        this.w.init(h);
        this.w.hp = 0;
    }
    tick(s, dt) {
        this.w.tick(s, dt);
    }
    remainingHp() {
        return this.w.maxHp;
    }
    hpRatioRemaining() {
        return 1;
    }
    recover(m) {
        this.w.recover(m);
    }
    getLastSpurtPair(_s, max, _b) {
        const d = this.w.distance;
        this.w.hp -= this.w.hpPerSecond(LAST_LEG, max) * ((d - CourseData_1.CourseHelpers.phaseStart(d, 2) - 60) / max);
        return [-1, max];
    }
}
/**
 * Skills da pista: brancas e douradas (2xxxxx) cujas condições dependem da pista, do clima,
 * da estação, do terreno ou da distância básica, e que podem ativar nesta corrida.
 * ground: 0–3 (Firm…Heavy); weather e season: 1–4, como no simulate.
 */
const COURSE_KEYS = ['track_id', 'rotation', 'season', 'weather', 'ground_condition', 'ground_type', 'is_basis_distance'];
function courseSkills(courseId, ground, weather, season) {
    const c = COURSE_DATA[courseId];
    if (!c)
        return [];
    const env = {
        track_id: c.raceTrackId,
        rotation: c.turn,
        season,
        weather,
        ground_condition: ground + 1,
        ground_type: c.surface,
        is_basis_distance: c.distance % 400 === 0 ? 1 : 0,
    };
    const atom = (t) => {
        const m = /^([a-z_]+)(==|!=|>=|<=|>|<)(-?\d+)$/.exec(t);
        if (!m || !(m[1] in env))
            return true; // condição da corrida em si: pode acontecer
        const a = env[m[1]], b = +m[3];
        return m[2] === '==' ? a === b : m[2] === '!=' ? a !== b : m[2] === '>=' ? a >= b : m[2] === '<=' ? a <= b : m[2] === '>' ? a > b : a < b;
    };
    const ok = (cond) => !cond || cond.split('@').some((alt) => alt.split('&').every(atom));
    const uses = (cond) => COURSE_KEYS.some((k) => (cond || '').includes(k));
    return Object.keys(SKILL_DATA).filter((id) => {
        if (!/^2\d{5}$/.test(id))
            return false;
        const alts = SKILL_DATA[id].alternatives || [];
        return alts.some((x) => uses(x.condition) || uses(x.precondition)) && alts.some((x) => ok(x.precondition) && ok(x.condition));
    });
}
/** Dados da skill no motor (condições, efeitos, duração), para a tela de detalhes. */
function skill(id) {
    return SKILL_DATA[id] || null;
}
// efeitos que duram um tempo (velocidade, aceleração, troca de faixa); os outros são instantâneos
const TIMED = new Set([21, 22, 27, 28, 31, 35]);
const isTimed = (id) => (SKILL_DATA[id]?.alternatives || []).some((a) => a.baseDuration > 0 && a.effects.some((e) => TIMED.has(e.type)));
/** Debuffs: skills com efeito em outras Umas e valor negativo. */
const debuffList = () => DEBUFF_IDS.slice();
exports.debuffList = debuffList;
const sorted = (a) => a.slice().sort((x, y) => x - y);
const pct = (s, p) => (s.length ? s[Math.min(s.length - 1, Math.max(0, Math.ceil(s.length * p) - 1))] : 0);
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
/** HP máximo → stamina da tela (desfaz a metade acima de 1200 e o mood). */
function hpToStamina(strategy, hp, d, mood) {
    let s = (1.25 * (hp - d)) / HP_COEF[strategy] / (1 + 0.02 * mood);
    if (s > 1200)
        s = 1200 + (s - 1200) * 2;
    return Math.max(0, Math.ceil(s));
}
function simulate(o) {
    const n = o.samples ?? 200;
    const strategy = STRATEGY[o.style] || 'Senkou';
    const course = CourseData_1.CourseHelpers.getCourse(o.courseId);
    const d = course.distance;
    const mood = o.mood;
    const horse = {
        speed: o.st[0] || 1,
        stamina: o.st[1] || 1,
        power: o.st[2] || 1,
        guts: o.st[3] || 1,
        wisdom: o.st[4] || 1,
        strategy,
        distanceAptitude: o.distApt,
        surfaceAptitude: o.surfApt,
        strategyAptitude: o.styleApt,
        mood,
    };
    const seed = o.seed ?? 20260708;
    const b0 = new RaceSolverBuilder_1.RaceSolverBuilder(n)
        .seed(seed, 0)
        .course(o.courseId)
        .ground((o.ground + 1))
        .mood(mood)
        .weather((o.weather || 1))
        .season((o.season || 1))
        .order(...ORDER[strategy])
        .numUmas(9)
        .assumeLaneMove(!!o.assumeLane);
    b0.horse(horse).otherHorse(horse);
    const wisdomSeeds = new Map();
    const wrng = new Random_1.Rule30CARng(seed, 0);
    for (let i = 0; i < 20; ++i)
        wrng.pair();
    const known = o.skills.filter((id) => id in SKILL_DATA);
    const timed = new Set(known.filter(isTimed));
    const timedD = new Set((o.debuffs || []).filter((id) => id in SKILL_DATA && isTimed(id)).map((id) => 'x' + id));
    for (const id of known) {
        wisdomSeeds.set(id, wrng.pair());
        const unique = SKILL_DATA[id].rarity >= 3 && SKILL_DATA[id].rarity <= 5;
        b0.addSkill(id, RaceSolver_1.Perspective.Self, unique ? o.uniqueLv ?? 1 : 1);
    }
    const debuffs = (o.debuffs || []).map((id) => 'x' + id).filter((id) => id in SKILL_DATA);
    for (const id of debuffs) {
        if (!wisdomSeeds.has(id))
            wisdomSeeds.set(id, wrng.pair());
        b0.addSkill(id, RaceSolver_1.Perspective.Other);
    }
    b0.withAsiwotameru();
    b0.useDefaultPacer();
    b0.withItidoriarasoi();
    if (o.witChecks !== false)
        b0.withWisdomChecks(wisdomSeeds);
    const b1 = b0.fork().hpPolicyFactory((c, p, r) => new RequiredHp(c, p.groundCondition, r));
    b0.hpPolicyFactory((c, p, r) => new TrackedHp(c, p.groundCondition, r));
    // skills que ativaram nesta corrida: id → [início, fim]
    let acts = new Map();
    let flags = { kakari: false, downhill: false, charged: false, struggle: false };
    b0.onSkillActivate((s, id, p) => {
        if (p !== RaceSolver_1.Perspective.Self) {
            const k = 'd:' + id.slice(1);
            if (debuffs.includes(id) && !acts.has(k))
                acts.set(k, [s.pos, timedD.has(id) ? -1 : s.pos]);
            return;
        }
        if (id === 'kakari')
            flags.kakari = true;
        else if (id === 'downhill')
            flags.downhill = true;
        else if (id === 'asitame')
            flags.charged = true;
        else if (id === 'itidoriarasoi')
            flags.struggle = true;
        else if (!acts.has(id))
            acts.set(id, [s.pos, timed.has(id) ? -1 : s.pos]);
    });
    b0.onSkillDeactivate((s, id, p) => {
        const a = acts.get(p === RaceSolver_1.Perspective.Self ? id : 'd:' + id.slice(1));
        if (a && a[1] < 0)
            a[1] = Math.min(s.pos, d);
    });
    const g0 = b0.build();
    const g1 = b1.build();
    const runs = [];
    const required = [];
    let maxHp = 0;
    for (let i = 0; i < n; ++i) {
        acts = new Map();
        flags = { kakari: false, downhill: false, charged: false, struggle: false };
        const s = g0.next().value;
        const hp = s.hp;
        const curve = [[0, 0, 3]];
        let next = d / 120;
        let t2 = -1, tTop = -1;
        let p0 = 0, t0 = 0;
        while (s.pos < d) {
            p0 = s.pos;
            t0 = s.accumulatetime.t;
            s.step(DT);
            if (t2 < 0 && s.phase >= 2)
                t2 = s.accumulatetime.t;
            if (t2 >= 0 && tTop < 0 && s.currentSpeed >= s.lastSpurtSpeed - 0.01)
                tTop = s.accumulatetime.t - t2;
            if (s.pos >= next) {
                curve.push([Math.min(d, s.pos), hp.w.hp, s.currentSpeed]);
                next += d / 120;
            }
        }
        // instante exato em que cruzou a chegada
        const tFin = t0 + ((d - p0) / Math.max(s.pos - p0, 1e-6)) * (s.accumulatetime.t - t0);
        s.cleanup();
        maxHp = hp.w.maxHp;
        curve[0][1] = maxHp;
        runs.push({
            time: tFin,
            // HP que sobra na chegada com o spurt inteiro (como o Umalator): se faltou, o que faltou
            balance: hp.full ? Math.min(hp.balance, hp.w.hp) : hp.balance,
            full: hp.full,
            check: hp.balance,
            hpEnd: hp.w.hp,
            downhillSave: hp.downhillSave,
            spurt: s.lastSpurtSpeed,
            vEnd: s.currentSpeed,
            toTop: tTop,
            acts,
            ...flags,
            curve,
        });
        const r = g1.next().value;
        while (r.pos < d) {
            r.step(DT);
            if (r.isLastSpurt)
                break;
        }
        required.push(r.hp.used);
    }
    const bal = sorted(runs.map((r) => r.balance));
    const times = sorted(runs.map((r) => r.time));
    const req = sorted(required);
    const median = pct(times, 0.5);
    const typical = runs.reduce((a, b) => (Math.abs(b.time - median) < Math.abs(a.time - median) ? b : a));
    const skillStats = {};
    for (const id of [...known, ...debuffs.map((x) => 'd:' + x.slice(1))]) {
        const hits = runs.map((r) => r.acts.get(id)).filter(Boolean);
        skillStats[id] = {
            rate: hits.length / n,
            at: hits.length ? pct(sorted(hits.map((h) => h[0])), 0.5) : -1,
            end: hits.length ? pct(sorted(hits.map((h) => (h[1] < 0 ? d : h[1]))), 0.5) : -1,
        };
    }
    const pack = (x) => ({
        time: x.time,
        balance: x.balance,
        check: x.check,
        toTop: x.toTop,
        rushed: x.kakari,
        curve: x.curve.map(([m, h, v]) => [Math.round(m), Math.round(h), Math.round(v * 100) / 100]),
        acts: [...x.acts].map(([id, [a, b]]) => [id, Math.round(a), Math.round(b < 0 ? d : b)]),
    });
    const rate = (k) => runs.filter((r) => r[k]).length / n;
    return {
        samples: n,
        maxHp,
        balance: { median: pct(bal, 0.5), worst: pct(bal, 0.1), min: bal[0], max: bal[bal.length - 1] },
        fullSpurt: rate('full'),
        staminaFor: {
            50: hpToStamina(strategy, pct(req, 0.5), d, o.mood),
            80: hpToStamina(strategy, pct(req, 0.8), d, o.mood),
            90: hpToStamina(strategy, pct(req, 0.9), d, o.mood),
            95: hpToStamina(strategy, pct(req, 0.95), d, o.mood),
            100: hpToStamina(strategy, req[req.length - 1], d, o.mood),
        },
        time: { median, best: times[0], worst: times[times.length - 1] },
        rushed: rate('kakari'),
        downhill: rate('downhill'),
        downhillSave: avg(runs.map((r) => r.downhillSave)),
        charged: rate('charged'),
        struggle: rate('struggle'),
        spurt: typical.spurt,
        toTop: typical.toTop,
        // corridas para o gráfico: a típica (tempo mediano), a melhor e a pior
        // tempo e velocidade na chegada de cada corrida, na ordem dos sorteios (para comparar em corpos)
        finish: runs.map((r) => [Math.round(r.time * 1000) / 1000, Math.round(r.vEnd * 100) / 100]),
        races: {
            typical: pack(typical),
            best: pack(runs.reduce((a, b) => (b.time < a.time ? b : a))),
            worst: pack(runs.reduce((a, b) => (b.time > a.time ? b : a))),
        },
        skills: skillStats,
        curve: typical.curve.map(([m, h, v]) => [Math.round(m), Math.round(h), Math.round(v * 100) / 100]),
        typicalActs: [...typical.acts].map(([id, [a, b]]) => [id, Math.round(a), Math.round(b < 0 ? d : b)]),
    };
}
/**
 * Quanto cada skill vale, em corpos (2,5 m): a mesma corrida com e sem ela, com os
 * mesmos sorteios. A skill testada entra por último, para não mudar os sorteios das outras.
 * Conta a chance de ativar pela Wit, como no jogo.
 */
function skillGain(o, id, samples = 100) {
    if (!(id in SKILL_DATA))
        return null;
    const others = o.skills.filter((x) => x !== id);
    return gainBetween(o, [others, o.debuffs || []], [[...others, id], o.debuffs || []], samples);
}
/**
 * Quanto um debuff recebido custa (corpos, negativo = perde): com todos os debuffs contra
 * todos menos ele. id null: todos os debuffs juntos (com contra sem).
 */
function debuffGain(o, id, samples = 100) {
    const all = o.debuffs || [];
    const without = id == null ? [] : all.filter((x) => x !== id);
    return gainBetween(o, [o.skills, without], [o.skills, all], samples);
}
/**
 * Tempo e velocidade na chegada de cada corrida. As sementes da Wit saem da ordem de
 * `others` (as skills de todas as versões comparadas) e `allDeb`, então a mesma skill tem
 * a mesma semente em qualquer versão: dá para comparar corrida a corrida.
 */
function finishRuns(o, others, allDeb, [skills, debs], samples) {
    const n = samples;
    const strategy = STRATEGY[o.style] || 'Senkou';
    const course = CourseData_1.CourseHelpers.getCourse(o.courseId);
    const d = course.distance;
    const mood = o.mood;
    const horse = {
        speed: o.st[0] || 1,
        stamina: o.st[1] || 1,
        power: o.st[2] || 1,
        guts: o.st[3] || 1,
        wisdom: o.st[4] || 1,
        strategy,
        distanceAptitude: o.distApt,
        surfaceAptitude: o.surfApt,
        strategyAptitude: o.styleApt,
        mood,
    };
    const seed = o.seed ?? 20260708;
    const b = new RaceSolverBuilder_1.RaceSolverBuilder(n)
        .seed(seed, 0)
        .course(o.courseId)
        .ground((o.ground + 1))
        .mood(mood)
        .weather((o.weather || 1))
        .season((o.season || 1))
        .order(...ORDER[strategy])
        .numUmas(9)
        .assumeLaneMove(!!o.assumeLane);
    b.horse(horse).otherHorse(horse);
    const ws = new Map();
    const wrng = new Random_1.Rule30CARng(seed, 0);
    for (let i = 0; i < 20; ++i)
        wrng.pair();
    // sementes da Wit por id, iguais nas duas versões
    const all = others.filter((x) => x in SKILL_DATA);
    const seeds = new Map(all.map((x) => [x, wrng.pair()]));
    for (const x of skills.filter((x) => x in SKILL_DATA)) {
        ws.set(x, seeds.get(x));
        const unique = SKILL_DATA[x].rarity >= 3 && SKILL_DATA[x].rarity <= 5;
        b.addSkill(x, RaceSolver_1.Perspective.Self, unique ? o.uniqueLv ?? 1 : 1);
    }
    // sementes dos debuffs: as mesmas nas duas versões
    for (const x of allDeb.map((x) => 'x' + x).filter((x) => x in SKILL_DATA))
        if (!seeds.has(x))
            seeds.set(x, wrng.pair());
    for (const x of debs.map((x) => 'x' + x).filter((x) => x in SKILL_DATA)) {
        if (!seeds.has(x))
            seeds.set(x, wrng.pair());
        ws.set(x, seeds.get(x));
        b.addSkill(x, RaceSolver_1.Perspective.Other);
    }
    b.withAsiwotameru();
    b.useDefaultPacer();
    b.withItidoriarasoi();
    if (o.witChecks !== false)
        b.withWisdomChecks(ws);
    const g = b.build();
    const out = [];
    for (let i = 0; i < n; ++i) {
        const s = g.next().value;
        let prevPos = 0, prevT = 0;
        while (s.pos < d) {
            prevPos = s.pos;
            prevT = s.accumulatetime.t;
            s.step(DT);
        }
        // instante exato em que cruzou a chegada
        const t = prevT + ((d - prevPos) / Math.max(s.pos - prevPos, 1e-6)) * (s.accumulatetime.t - prevT);
        out.push([t, s.currentSpeed]);
        s.cleanup();
    }
    return out;
}
const gainOf = (a, b) => {
    const gains = a.map(([t0], i) => ((t0 - b[i][0]) * b[i][1]) / 2.5);
    const g = sorted(gains);
    return { mean: avg(gains), median: pct(g, 0.5), min: g[0], max: g[g.length - 1] };
};
/** Corpos que a versão B chega na frente da A (mesmas corridas sorteadas). */
function gainBetween(o, A, B, samples) {
    const others = [...new Set([...A[0], ...B[0]])];
    const allDeb = [...new Set([...A[1], ...B[1]])];
    return gainOf(finishRuns(o, others, allDeb, A, samples), finishRuns(o, others, allDeb, B, samples));
}
/**
 * Busca de skills: as corridas da build sem a skill nova, uma vez só (servem para todas
 * as skills testadas com o mesmo número de corridas).
 */
function baseRuns(o, samples = 100) {
    return finishRuns(o, o.skills, o.debuffs || [], [o.skills, o.debuffs || []], samples);
}
/** Ganho da skill `id` (já em o.skills, no fim) contra as corridas de baseRuns. */
function skillGainVs(o, id, base) {
    if (!(id in SKILL_DATA))
        return null;
    const others = [...o.skills.filter((x) => x !== id), id];
    const debs = o.debuffs || [];
    return gainOf(base, finishRuns(o, others, debs, [others, debs], base.length));
}

},
"vendor/ActivationConditions": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Conditions = exports.noopUniformRandom = exports.uniformRandom = exports.erlangRandom = exports.logNormalRandom = exports.noopRandom = exports.noopImmediate = exports.OrOperator = exports.AndOperator = exports.GteOperator = exports.GtOperator = exports.LteOperator = exports.LtOperator = exports.NeqOperator = exports.EqOperator = void 0;
exports.immediate = immediate;
exports.random = random;
exports.noopLogNormalRandom = noopLogNormalRandom;
exports.noopErlangRandom = noopErlangRandom;
const assert_1 = require("./assert");
const CourseData_1 = require("./CourseData");
const HorseTypes_1 = require("./HorseTypes");
const Region_1 = require("./Region");
const ActivationSamplePolicy_1 = require("./ActivationSamplePolicy");
// K as in SKI combinators
function kTrue(_) {
    return true;
}
function withDefaultCond(r) {
    if (r instanceof Region_1.RegionList) {
        return [r, kTrue];
    }
    return r;
}
class EqOperator {
    constructor(condition, argument) {
        this.condition = condition;
        this.argument = argument;
        this.samplePolicy = condition.samplePolicy;
    }
    apply(regions, course, horse, extra) {
        return withDefaultCond(this.condition.filterEq(regions, this.argument, course, horse, extra));
    }
}
exports.EqOperator = EqOperator;
class NeqOperator {
    constructor(condition, argument) {
        this.condition = condition;
        this.argument = argument;
        this.samplePolicy = condition.samplePolicy;
    }
    apply(regions, course, horse, extra) {
        return withDefaultCond(this.condition.filterNeq(regions, this.argument, course, horse, extra));
    }
}
exports.NeqOperator = NeqOperator;
class LtOperator {
    constructor(condition, argument) {
        this.condition = condition;
        this.argument = argument;
        this.samplePolicy = condition.samplePolicy;
    }
    apply(regions, course, horse, extra) {
        return withDefaultCond(this.condition.filterLt(regions, this.argument, course, horse, extra));
    }
}
exports.LtOperator = LtOperator;
class LteOperator {
    constructor(condition, argument) {
        this.condition = condition;
        this.argument = argument;
        this.samplePolicy = condition.samplePolicy;
    }
    apply(regions, course, horse, extra) {
        return withDefaultCond(this.condition.filterLte(regions, this.argument, course, horse, extra));
    }
}
exports.LteOperator = LteOperator;
class GtOperator {
    constructor(condition, argument) {
        this.condition = condition;
        this.argument = argument;
        this.samplePolicy = condition.samplePolicy;
    }
    apply(regions, course, horse, extra) {
        return withDefaultCond(this.condition.filterGt(regions, this.argument, course, horse, extra));
    }
}
exports.GtOperator = GtOperator;
class GteOperator {
    constructor(condition, argument) {
        this.condition = condition;
        this.argument = argument;
        this.samplePolicy = condition.samplePolicy;
    }
    apply(regions, course, horse, extra) {
        return withDefaultCond(this.condition.filterGte(regions, this.argument, course, horse, extra));
    }
}
exports.GteOperator = GteOperator;
class AndOperator {
    constructor(left, right) {
        this.left = left;
        this.right = right;
        this.samplePolicy = left.samplePolicy.reconcile(right.samplePolicy);
    }
    apply(regions, course, horse, extra) {
        const [leftval, leftcond] = this.left.apply(regions, course, horse, extra);
        const [rightval, rightcond] = this.right.apply(leftval, course, horse, extra);
        if (leftcond === kTrue && rightcond === kTrue) {
            // avoid allocating an unnecessary closure object in the common case of no dynamic conditions
            return [rightval, kTrue];
        }
        return [rightval, (s) => leftcond(s) && rightcond(s)];
    }
}
exports.AndOperator = AndOperator;
class OrOperator {
    constructor(left, right) {
        this.left = left;
        this.right = right;
        // not entirely clear what the right thing to do here is
        // but i'm pretty sure there are no skills with disjunctive conditions that
        // would have different sample policies (probably)
        this.samplePolicy = left.samplePolicy.reconcile(right.samplePolicy);
    }
    apply(regions, course, horse, extra) {
        const [leftval, leftcond] = this.left.apply(regions, course, horse, extra);
        const [rightval, rightcond] = this.right.apply(regions, course, horse, extra);
        // FIXME this is, technically, completely broken. really the correct way to do this is to tie dynamic conditions to regions
        // and propagate them during union and intersection. however, that's really annoying, and it turns out in practice that
        // dynamic conditions never actually change between branches of an or operator if the static conditions differ, in which case
        // this works out just fine. specifically, it's fine if /either/ the dynamic conditions differ or the static conditions differ
        // between branches, but not both.
        // eg, consider something like phase==0&accumulatetime>=20@phase==1&accumulatetime>=30
        // suppose phase 0 lasts 21 seconds, in which case the left branch would not trigger. the right branch then should not trigger
        // until 30 seconds, but this obviously does because it's broken. conditions like this do not currently appear on any skills.
        // unfortunately, there's not really a way here to assert that leftcond and rightcond are the same.
        // this is rather risky. i don't like it.
        // TODO actually, it's perfectly possible to just inspect the tree to make sure the above limitations are satisfied.
        return [leftval.union(rightval), (s) => leftcond(s) || rightcond(s)];
    }
}
exports.OrOperator = OrOperator;
function notSupported(_0, _1, _2, _3, extra) {
    (0, assert_1.assert)(false, 'unsupported comparison');
    throw 0; // appease typescript
}
function noop(regions, _1, _2, _3, extra) {
    return regions;
}
const noopAll = Object.freeze({
    filterEq: noop,
    filterNeq: noop,
    filterLt: noop,
    filterLte: noop,
    filterGt: noop,
    filterGte: noop
});
exports.noopImmediate = Object.freeze(Object.assign({ samplePolicy: ActivationSamplePolicy_1.ImmediatePolicy }, noopAll));
exports.noopRandom = Object.freeze(Object.assign({ samplePolicy: ActivationSamplePolicy_1.RandomPolicy }, noopAll));
const defaultImmediate = Object.freeze({
    samplePolicy: ActivationSamplePolicy_1.ImmediatePolicy,
    filterEq: notSupported,
    filterNeq: notSupported,
    filterLt: notSupported,
    filterLte: notSupported,
    filterGt: notSupported,
    filterGte: notSupported
});
function immediate(o) {
    return Object.assign({}, defaultImmediate, o);
}
const defaultRandom = Object.freeze({
    samplePolicy: ActivationSamplePolicy_1.RandomPolicy,
    filterEq: notSupported,
    filterNeq: notSupported,
    filterLt: notSupported,
    filterLte: notSupported,
    filterGt: notSupported,
    filterGte: notSupported
});
function random(o) {
    return Object.assign({}, defaultRandom, o);
}
// ive tried various things to make this return a [xRandom,noopXRandom] pair but seem to run into some typescript bugs
// or something
// it doesnt really make sense to me
function distributionRandomFactory(cls) {
    const cache = Object.create(null);
    return function (...args) {
        const o = args.pop();
        const key = args.join(',');
        // we know that after pop() args is just Ts but typescript doesn't, hence the cast
        const policy = key in cache ? cache[key] : (cache[key] = Object.freeze(new cls(...args)));
        return Object.assign({
            samplePolicy: policy,
            filterEq: notSupported,
            filterNeq: notSupported,
            filterLt: notSupported,
            filterLte: notSupported,
            filterGt: notSupported,
            filterGte: notSupported
        }, o);
    };
}
exports.logNormalRandom = distributionRandomFactory(ActivationSamplePolicy_1.LogNormalRandomPolicy);
exports.erlangRandom = distributionRandomFactory(ActivationSamplePolicy_1.ErlangRandomPolicy);
exports.uniformRandom = distributionRandomFactory(ActivationSamplePolicy_1.UniformRandomPolicy);
function noopLogNormalRandom(mu, sigma) {
    return (0, exports.logNormalRandom)(mu, sigma, noopAll);
}
function noopErlangRandom(k, lambda) {
    return (0, exports.erlangRandom)(k, lambda, noopAll);
}
exports.noopUniformRandom = (0, exports.uniformRandom)(noopAll);
function noopSectionRandom(start, end) {
    function sectionRandom(regions, _0, course, _1, extra) {
        const bounds = new Region_1.Region(start * (course.distance / 24), end * (course.distance / 24));
        return regions.rmap(r => r.intersect(bounds));
    }
    return random({
        filterEq: sectionRandom,
        filterNeq: sectionRandom,
        filterLt: sectionRandom,
        filterLte: sectionRandom,
        filterGt: sectionRandom,
        filterGte: sectionRandom
    });
}
function valueFilter(getValue) {
    return immediate({
        filterEq(regions, value, course, horse, extra) {
            return getValue(course, horse, extra) == value ? regions : new Region_1.RegionList();
        },
        filterNeq(regions, value, course, horse, extra) {
            return getValue(course, horse, extra) != value ? regions : new Region_1.RegionList();
        },
        filterLt(regions, value, course, horse, extra) {
            return getValue(course, horse, extra) < value ? regions : new Region_1.RegionList();
        },
        filterLte(regions, value, course, horse, extra) {
            return getValue(course, horse, extra) <= value ? regions : new Region_1.RegionList();
        },
        filterGt(regions, value, course, horse, extra) {
            return getValue(course, horse, extra) > value ? regions : new Region_1.RegionList();
        },
        filterGte(regions, value, course, horse, extra) {
            return getValue(course, horse, extra) >= value ? regions : new Region_1.RegionList();
        }
    });
}
function orderFilter(getPos) {
    return immediate({
        filterEq(regions, arg, _0, _1, extra) {
            if (extra.orderRange != null) {
                const pos = getPos(arg, extra.numUmas);
                return pos >= extra.orderRange[0] && pos <= extra.orderRange[1] ? regions : new Region_1.RegionList();
            }
            return regions;
        },
        filterNeq(regions, arg, _0, _1, extra) {
            if (extra.orderRange != null) {
                const pos = getPos(arg, extra.numUmas);
                return pos < extra.orderRange[0] || pos > extra.orderRange[1] ? regions : new Region_1.RegionList();
            }
            return regions;
        },
        filterLt(regions, arg, course, _, extra) {
            if (extra.orderRange != null) {
                (0, assert_1.assert)(1 <= extra.orderRange[0] && extra.orderRange[0] <= extra.orderRange[1]);
                // ignore forward order conditions in the last leg (important for e.g. NY Opera unique)
                // however, add some room after the start of last leg so that forward order skills that proc at the
                // beginning of last leg won't proc on backlines
                const end = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2) + 100, course.distance);
                const pos = getPos(arg, extra.numUmas);
                return extra.orderRange[0] < pos ? regions : regions.rmap(r => r.intersect(end));
            }
            return regions;
        },
        filterLte(regions, arg, course, _, extra) {
            if (extra.orderRange != null) {
                (0, assert_1.assert)(1 <= extra.orderRange[0] && extra.orderRange[0] <= extra.orderRange[1]);
                const end = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2) + 100, course.distance);
                const pos = getPos(arg, extra.numUmas);
                return extra.orderRange[0] <= pos ? regions : regions.rmap(r => r.intersect(end));
            }
            return regions;
        },
        filterGt(regions, arg, _0, _1, extra) {
            if (extra.orderRange != null) {
                (0, assert_1.assert)(extra.orderRange[0] <= extra.orderRange[1] && extra.orderRange[1] <= extra.numUmas);
                const pos = getPos(arg, extra.numUmas);
                return pos < extra.orderRange[1] ? regions : new Region_1.RegionList();
            }
            return regions;
        },
        filterGte(regions, arg, _0, _1, extra) {
            if (extra.orderRange != null) {
                (0, assert_1.assert)(extra.orderRange[0] <= extra.orderRange[1] && extra.orderRange[1] <= extra.numUmas);
                const pos = getPos(arg, extra.numUmas);
                return pos <= extra.orderRange[1] ? regions : new Region_1.RegionList();
            }
            return regions;
        }
    });
}
function orderInFilter(rate) {
    return immediate({
        filterEq(regions, one, _0, _1, extra) {
            (0, assert_1.assert)(one == 1, 'must be order_rate_inXX_continue==1');
            if (extra.orderRange != null) {
                (0, assert_1.assert)(1 <= extra.orderRange[0] && extra.orderRange[0] <= extra.orderRange[1]);
                return extra.orderRange[0] <= Math.round(rate * extra.numUmas) ? regions : new Region_1.RegionList();
            }
            return regions;
        }
    });
}
function orderOutFilter(rate) {
    return immediate({
        filterEq(regions, one, _0, _1, extra) {
            (0, assert_1.assert)(one == 1, 'must be order_rate_outXX_continue==1');
            if (extra.orderRange != null) {
                (0, assert_1.assert)(extra.orderRange[0] <= extra.orderRange[1] && extra.orderRange[1] <= extra.numUmas);
                return Math.round(rate * extra.numUmas) <= extra.orderRange[1] ? regions : new Region_1.RegionList();
            }
            return regions;
        }
    });
}
/*
    accumulatetime, activate_count_all, activate_count_end_after, activate_count_heal, activate_count_middle, activate_count_start,
    all_corner_random, always, bashin_diff_behind, bashin_diff_infront, behind_near_lane_time, behind_near_lane_time_set1, blocked_all_continuetime,
    blocked_front, blocked_front_continuetime, blocked_side_continuetime, change_order_onetime, change_order_up_end_after,
    change_order_up_finalcorner_after, compete_fight_count, corner, corner_random, distance_diff_rate, distance_diff_top, distance_rate,
    distance_rate_after_random, distance_type, down_slope_random, grade, ground_condition, ground_type, hp_per, infront_near_lane_time, is_badstart,
    is_basis_distance, is_behind_in, is_exist_chara_id, is_finalcorner, is_finalcorner_laterhalf, is_finalcorner_random, is_hp_empty_onetime,
    is_last_straight_onetime, is_lastspurt, is_move_lane, is_overtake, is_surrounded, is_temptation, lane_type, last_straight_random, near_count,
    order, order_rate, order_rate_in20_continue, order_rate_in40_continue, order_rate_out40_continue, order_rate_out50_continue,
    order_rate_out70_continue, overtake_target_no_order_up_time, overtake_target_time, phase, phase_firsthalf_random, phase_laterhalf_random,
    phase_random, popularity, post_number, random_lot, remain_distance, remain_distance_viewer_id, rotation, running_style,
    running_style_count_nige_otherself, running_style_count_oikomi_otherself, running_style_count_same, running_style_count_same_rate,
    running_style_count_sashi_otherself, running_style_count_senko_otherself, running_style_equal_popularity_one,
    running_style_temptation_count_nige, running_style_temptation_count_oikomi, running_style_temptation_count_sashi,
    running_style_temptation_count_senko, same_skill_horse_count, season, slope, straight_front_type, straight_random, temptation_count,
    temptation_count_behind, temptation_count_infront, track_id, up_slope_random, weather
*/
exports.Conditions = Object.freeze({
    accumulatetime: immediate({
        filterGte(regions, t, course, _, extra) {
            // unfortunate hack. because we end up selecting only one region to use as the trigger, if the dynamic
            // condition isn't satisfied there the skill fails to activate, even if it would have activated in a later
            // region. this mostly affects じゃじゃウマ娘, where if a track starts with a hill but it takes longer than 10s
            // to traverse the hill the skill fails to activate entirely, when really it should activate on a later hill
            // but we threw the other regions out because it has the immediate sample policy.
            // so resolve this by estimating where the skill can't possibly activate and then statically filtering that
            // area out. due to the need to accelerate as well as factors like pace down etc, baseSpeed * t typically
            // overestimates the distance traveled so use 0.85 * baseSpeed * t instead. underestimating is a bit
            // dangerous but i believe this solves all the cases where this is an issue in practice.
            // 
            // VERY UGLY: skip doing this for skills that combine accumulatetime with a random or mock random condition,
            // because otherwise this would cause it to whiff less than it should
            // (consider the case of phase_random==0&accumulatetime>=3 for example)
            // FIXME nasty
            let allowedRegion;
            if ([
                '100302211', '100403111', '100501111', '101001211', '101002111', '101021', '101802111', '101901111', '102002211', '102302111',
                '103103211', '103203211', '103301111', '103501111', '103801211', '103802111', '103802121', '104002111', '104201211', '105201111',
                '105202211', '106003111', '106401111', '109302211', '110001111', '110001121', '110001211', '110602111', '110651', '112402111',
                '120681', '200401', '200441', '200442', '200521', '200831', '200861', '200891', '200921', '201011', '201012', '201021', '201022',
                '201071', '201072', '201091', '201092', '201141', '201142', '201201', '201202', '201271', '201272', '201302', '201401', '201402',
                '201491', '201492', '201591', '201592', '201651', '201652', '201661', '201662', '202301', '202302', '202303', '202351', '202352',
                '203601', '203602', '203861', '203862', '203871', '203872', '204001', '204002', '204041', '204042', '408011', '409051', '412011',
                '412031'
            ].indexOf(extra.skillId) > -1) {
                allowedRegion = new Region_1.Region(0, course.distance);
            }
            else {
                const baseSpeed = 20.0 - (course.distance - 2000) / 1000.0;
                allowedRegion = new Region_1.Region(0.85 * baseSpeed * t, course.distance);
            }
            return [regions.rmap(r => r.intersect(allowedRegion)), (s) => s.accumulatetime.t >= t];
        }
    }),
    activate_count_all: immediate({
        filterLte(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCount.reduce((a, b) => a + b) <= n];
        },
        filterGte(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCount.reduce((a, b) => a + b) >= n];
        }
    }),
    activate_count_end_after: immediate({
        filterGte(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCount[2] >= n];
        }
    }),
    activate_count_heal: immediate({
        filterGte(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCountHeal >= n];
        }
    }),
    activate_count_later_half: immediate({
        filterGte(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCountLaterHalf >= n];
        }
    }),
    activate_count_middle: immediate({
        filterEq(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCount[1] == n];
        },
        filterGte(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCount[1] >= n];
        }
    }),
    activate_count_start: immediate({
        filterGte(regions, n, _0, _1, extra) {
            return [regions, (s) => s.activateCount[0] >= n];
        }
    }),
    all_corner_random: {
        samplePolicy: ActivationSamplePolicy_1.AllCornerRandomPolicy,
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be all_corner_random==1');
            const corners = course.corners.map(c => new Region_1.Region(c.start, c.start + c.length));
            return regions.rmap(r => corners.map(c => r.intersect(c)));
        },
        filterNeq: notSupported,
        filterLt: notSupported,
        filterLte: notSupported,
        filterGt: notSupported,
        filterGte: notSupported
    },
    always: exports.noopImmediate,
    // NB. since skill conditions are processed before any skill activations, stats here are base stats (i.e. greens are not included)
    base_power: valueFilter((_, horse, extra) => horse.power),
    base_speed: valueFilter((_, horse, extra) => horse.speed),
    base_stamina: valueFilter((_, horse, extra) => horse.stamina),
    base_guts: valueFilter((_, horse, extra) => horse.guts),
    base_wiz: valueFilter((_, horse, extra) => horse.wisdom),
    bashin_diff_behind: noopErlangRandom(3, 2.0),
    bashin_diff_infront: noopErlangRandom(3, 2.0),
    behind_near_lane_time: noopErlangRandom(3, 2.0),
    // NB. at least in theory _set1 should have a slightly more early-biased distribution since it's technically easier to activate, but I don't
    // really think it makes much of a difference. Same with blocked_front vs blocked_front_continuetime I suppose.
    behind_near_lane_time_set1: noopErlangRandom(3, 2.0),
    blocked_all_continuetime: noopErlangRandom(3, 2.0),
    blocked_front: noopErlangRandom(3, 2.0),
    blocked_front_continuetime: noopErlangRandom(3, 2.0),
    blocked_side_continuetime: noopErlangRandom(3, 2.0),
    change_order_onetime: noopErlangRandom(3, 2.0),
    change_order_up_end_after: (0, exports.erlangRandom)(3, 2.0, {
        filterGte(regions, _0, course, _1, extra) {
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2), course.distance);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    change_order_up_finalcorner_after: (0, exports.erlangRandom)(3, 2.0, {
        filterGte(regions, _0, course, _1, extra) {
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.corners), 'course corners must be sorted by start');
            if (course.corners.length == 0) {
                return new Region_1.RegionList();
            }
            const finalCornerStart = course.corners[course.corners.length - 1].start;
            const bounds = new Region_1.Region(finalCornerStart, course.distance);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    change_order_up_middle: (0, exports.erlangRandom)(3, 2.0, {
        filterGte(regions, _0, course, _1, extra) {
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 1), CourseData_1.CourseHelpers.phaseEnd(course.distance, 1));
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    compete_fight_count: (0, exports.uniformRandom)({
        filterGt(regions, _0, course, _1, extra) {
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.straights), 'course straights must be sorted by start');
            const lastStraight = course.straights[course.straights.length - 1];
            return regions.rmap(r => r.intersect(lastStraight));
        }
    }),
    corner: immediate({
        filterEq(regions, cornerNum, course, _, extra) {
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.corners), 'course corners must be sorted by start');
            if (cornerNum == 0) {
                // can't simply use straights here as there may be parts of a course which are neither corners nor straights
                let lastEnd = 0;
                const nonCorners = course.corners.map(c => {
                    const r = new Region_1.Region(lastEnd, c.start);
                    lastEnd = c.start + c.length;
                    return r;
                });
                if (lastEnd != course.distance) {
                    nonCorners.push(new Region_1.Region(lastEnd, course.distance));
                }
                return regions.rmap(r => nonCorners.map(s => r.intersect(s)));
            }
            else if (course.corners.length + cornerNum >= 5) {
                const corners = [];
                for (let cornerIdx = course.corners.length + cornerNum - 5; cornerIdx >= 0; cornerIdx -= 4) {
                    const corner = course.corners[cornerIdx];
                    corners.push(new Region_1.Region(corner.start, corner.start + corner.length));
                }
                corners.reverse();
                return regions.rmap(r => corners.map(c => r.intersect(c)));
            }
            else {
                return new Region_1.RegionList();
            }
        },
        filterNeq(regions, cornerNum, course, _, extra) {
            (0, assert_1.assert)(cornerNum == 0, 'only supports corner!=0');
            const corners = course.corners.map(c => new Region_1.Region(c.start, c.start + c.length));
            return regions.rmap(r => corners.map(c => r.intersect(c)));
        }
    }),
    corner_count: valueFilter((course, _, extra) => course.corners.length),
    // FIXME this shouldn't actually be random, since in cases like corner_random==1@corner_random==2 it should sample
    // only from the first corner and not from the combined regions, so it needs its own sample policy
    // actually, that's slightly annoying to handle since corners come in back-to-back pairs, so their regions will
    // get merged by the union operation.
    // the real way to fix this is to finally allow placing multiple triggers, then each branch of an @ can simply
    // place its own trigger and the problem goes away.
    corner_random: random({
        filterEq(regions, cornerNum, course, _, extra) {
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.corners), 'course corners must be sorted by start');
            // FIXME annoying hack for the corner skills. TEMPORARY. see the note above for why we do this. this condition is
            // considerably more important in global than in jp (since early global does not have all_corner_random)
            // these are all the corner_random==1@corner_random==2@corner_random==3@corner_random==4 skills
            if ([
                '200331', '200332', '200333', '200341', '200342', '200343', '200351', '200352', '200353',
                '200971', '200972', '201041', '201042', '201111', '201112', '201181', '201182',
                '201251', '201252', '201321', '201322', '201391', '201392', '201461', '201462'
            ].indexOf(extra.skillId) > -1) {
                if (cornerNum == 1) {
                    const corner = course.corners[Math.max(course.corners.length - 4, 0)];
                    const cornerBounds = new Region_1.Region(corner.start, corner.start + corner.length);
                    return regions.rmap(r => r.intersect(cornerBounds));
                }
                else {
                    return new Region_1.RegionList();
                }
            }
            if (course.corners.length + cornerNum >= 5) {
                const corner = course.corners[course.corners.length + cornerNum - 5];
                const cornerBounds = new Region_1.Region(corner.start, corner.start + corner.length);
                return regions.rmap(r => r.intersect(cornerBounds));
            }
            else {
                return new Region_1.RegionList();
            }
        }
    }),
    course_distance: valueFilter((course, _, extra) => course.distance),
    distance_diff_rate: exports.noopImmediate,
    distance_diff_top: exports.noopImmediate,
    distance_diff_top_float: exports.noopImmediate,
    distance_rate: immediate({
        filterLte(regions, rate, course, _, extra) {
            const bounds = new Region_1.Region(0, course.distance * rate / 100);
            return regions.rmap(r => r.intersect(bounds));
        },
        filterGte(regions, rate, course, _, extra) {
            const bounds = new Region_1.Region(course.distance * rate / 100, course.distance);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    distance_rate_after_random: random({
        filterEq(regions, rate, course, _, extra) {
            const bounds = new Region_1.Region(course.distance * rate / 100, course.distance);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    distance_type: immediate({
        filterEq(regions, distanceType, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsDistanceType(distanceType);
            if (course.distanceType == distanceType) {
                return regions;
            }
            else {
                return new Region_1.RegionList();
            }
        },
        filterNeq(regions, distanceType, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsDistanceType(distanceType);
            if (course.distanceType != distanceType) {
                return regions;
            }
            else {
                return new Region_1.RegionList();
            }
        }
    }),
    down_slope_random: random({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be down_slope_random==1');
            const slopes = course.slopes.filter(s => s.slope < 0).map(s => new Region_1.Region(s.start, s.start + s.length));
            return regions.rmap(r => slopes.map(s => r.intersect(s)));
        }
    }),
    fan_count: exports.noopImmediate,
    furlong: immediate({
        filterEq(regions, n, _0, _1, extra) {
            const bounds = new Region_1.Region(200 * n, 200 * n + 200);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    grade: valueFilter((_0, _1, extra) => extra.grade),
    ground_condition: valueFilter((_0, _1, extra) => extra.groundCondition),
    ground_type: valueFilter((course, _, extra) => course.surface),
    hp_per: immediate({
        filterLte(regions, hpPer, _0, _1, extra) {
            hpPer /= 100;
            return [regions, (s) => s.hp.hpRatioRemaining() <= hpPer];
        },
        filterGte(regions, hpPer, _0, _1, extra) {
            hpPer /= 100;
            return [regions, (s) => s.hp.hpRatioRemaining() >= hpPer];
        }
    }),
    infront_near_lane_time: noopErlangRandom(3, 2.0),
    is_abroad: immediate({
        filterEq(regions, flag, course, _, extra) {
            (0, assert_1.assert)(flag == 0 || flag == 1, 'must be is_abroad==0 or is_abroad==1');
            return ([10201, 10202, 10203].indexOf(course.raceTrackId) > -1) == !!flag ? regions : new Region_1.RegionList();
        }
    }),
    is_activate_any_skill: immediate({
        filterEq(regions, one, _0, _1, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_activate_any_skill==1');
            return [regions, (s) => s.activateCountLastFrame > 0];
        }
    }),
    // NB. upstream flags this as "not properly implemented for xtoproad unique"
    is_activate_heal_skill: immediate({
        filterEq(regions, one, _0, _1, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_activate_heal_skill==1');
            return [regions, (s) => s.activateCountHealLastFrame > 0];
        }
    }),
    is_activate_other_skill_detail: immediate({
        filterEq(regions, one, _0, _1, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_activate_other_skill_detail==1');
            return [regions, (s) => s.usedSkills.has(extra.skillId)];
        }
    }),
    is_basis_distance: immediate({
        filterEq(regions, flag, course, _, extra) {
            (0, assert_1.assert)(flag == 0 || flag == 1, 'must be is_basis_distance==0 or is_basis_distance==1');
            return Math.min(course.distance % 400, 1) != flag ? regions : new Region_1.RegionList();
        }
    }),
    is_badstart: immediate({
        filterEq(regions, flag, _0, _1, extra) {
            (0, assert_1.assert)(flag == 0 || flag == 1, 'must be is_badstart==0 or is_badstart==1');
            const f = flag ? ((s) => s.startDelay > 0.08) : ((s) => s.startDelay <= 0.08);
            return [regions, f];
        }
    }),
    is_behind_in: exports.noopImmediate,
    is_dirtgrade: immediate({
        filterEq(regions, flag, course, _, extra) {
            (0, assert_1.assert)(flag == 1, 'must be is_dirtgrade==1');
            return [10101, 10103, 10104, 10105].indexOf(course.raceTrackId) > -1 ? regions : new Region_1.RegionList();
        },
        filterNeq(regions, flag, course, _, extra) {
            (0, assert_1.assert)(flag == 1, 'must be is_dirtgrade!=1');
            return [10101, 10103, 10104, 10105].indexOf(course.raceTrackId) == -1 ? regions : new Region_1.RegionList();
        }
    }),
    is_exist_skill_id: exports.noopImmediate,
    is_finalcorner: immediate({
        filterEq(regions, flag, course, _, extra) {
            (0, assert_1.assert)(flag == 0 || flag == 1, 'must be is_finalcorner==0 or is_finalcorner==1');
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.corners), 'course corners must be sorted by start');
            if (course.corners.length == 0) {
                return new Region_1.RegionList();
            }
            const finalCornerStart = course.corners[course.corners.length - 1].start;
            const bounds = flag ? new Region_1.Region(finalCornerStart, course.distance) : new Region_1.Region(0, finalCornerStart);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    is_finalcorner_laterhalf: immediate({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_finalcorner_laterhalf==1');
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.corners), 'course corners must be sorted by start');
            if (course.corners.length == 0) {
                return new Region_1.RegionList();
            }
            const fc = course.corners[course.corners.length - 1];
            const bounds = new Region_1.Region((fc.start + fc.start + fc.length) / 2, fc.start + fc.length);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    is_finalcorner_random: random({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_finalcorner_random==1');
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.corners), 'course corners must be sorted by start');
            if (course.corners.length == 0) {
                return new Region_1.RegionList();
            }
            const fc = course.corners[course.corners.length - 1];
            const bounds = new Region_1.Region(fc.start, fc.start + fc.length);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    is_hp_empty_onetime: immediate({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_hp_empty_onetime==1');
            return [regions, (s) => s.hp.remainingHp() <= 0];
        }
    }),
    is_lastspurt: immediate({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_lastspurt==1');
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2), course.distance);
            return [regions.rmap(r => r.intersect(bounds)), (s) => s.isLastSpurt];
        }
    }),
    is_last_straight: immediate({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_last_straight_onetime==1');
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.straights), 'course straights must be sorted by start');
            const lastStraight = course.straights[course.straights.length - 1];
            return regions.rmap(r => r.intersect(lastStraight));
        }
    }),
    is_last_straight_onetime: immediate({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be is_last_straight_onetime==1');
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.straights), 'course straights must be sorted by start');
            const lastStraightStart = course.straights[course.straights.length - 1].start;
            // TODO ask kuromi about this or something
            const trigger = new Region_1.Region(lastStraightStart, lastStraightStart + 10);
            return regions.rmap(r => r.intersect(trigger));
        }
    }),
    is_move_lane: noopErlangRandom(5, 1.0),
    is_other_character_activate_advantage_skill: exports.noopRandom,
    is_overtake: noopErlangRandom(1, 2.0),
    is_popularity_top_character_activate_advantage_skill: exports.noopRandom,
    is_surrounded: noopErlangRandom(3, 2.0),
    is_temptation: immediate({
        filterEq(regions, b, _0, _1, extra) {
            return [regions, (s) => +s.isKakari == b];
        }
    }),
    is_used_skill_id: immediate({
        filterEq(regions, skillId, _0, _1, extra) {
            return [regions, (s) => s.usedSkills.has('' + skillId)];
        }
    }),
    lane_type: exports.noopImmediate,
    lastspurt: immediate({
        filterEq(regions, case_, course, _, extra) {
            // NB. not entirely sure these are correct, based on some vague remarks made by kuromi once
            let f;
            switch (case_) {
                case 1:
                    f = (s) => s.isLastSpurt && s.lastSpurtTransition != -1;
                    break;
                case 2:
                    f = (s) => s.isLastSpurt && s.lastSpurtTransition == -1;
                    break;
                case 3:
                    f = (s) => !s.isLastSpurt;
                    break;
                default:
                    (0, assert_1.assert)(1 <= case_ && case_ <= 3, 'lastspurt case must be 1-3');
            }
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2), course.distance);
            return [regions.rmap(r => r.intersect(bounds)), f];
        }
    }),
    motivation: valueFilter((_0, horse, extra) => horse.mood + 3), // go from -2 to 2 to 1-5 scale
    near_count: noopErlangRandom(3, 2.0),
    near_infront_count: noopErlangRandom(3, 2.0),
    order: orderFilter((pos, _) => pos),
    order_rate: orderFilter((rate, numUmas) => Math.round(numUmas * (rate / 100.0))),
    order_rate_in20_continue: orderInFilter(0.2),
    order_rate_in40_continue: orderInFilter(0.4),
    order_rate_in50_continue: orderInFilter(0.5),
    order_rate_in80_continue: orderInFilter(0.8),
    order_rate_out20_continue: orderOutFilter(0.2),
    order_rate_out40_continue: orderOutFilter(0.4),
    order_rate_out50_continue: orderOutFilter(0.5),
    order_rate_out70_continue: orderOutFilter(0.7),
    overtake_target_no_order_up_time: noopErlangRandom(3, 2.0),
    overtake_target_time: noopErlangRandom(3, 2.0),
    phase: {
        samplePolicy: ActivationSamplePolicy_1.ImmediatePolicy,
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            // add a little bit to the end to account for the fact that phase check happens later than skill activations
            // this is mainly relevant for skills with phase condition + a corner condition (e.g. kanata) because corner check
            // occurs before skill activations so when the start of a corner exactly coincides with the end of a phase (e.g.,
            // chuukyou 1800 dirt) these skills can activate on the first frame of what would be the next phase
            // obviously hard coding the skills we want to fudge this for is not really ideal, but it's not clear that it's
            // safe to do in all cases. technically to fix this `phase` should probably be a dynamic condition that actually
            // checks the phase to match in-game mechanics
            const fudge = ['100591', '900591', '110261', '910261', '110191', '910191', '120451', '920451', '101502121'].indexOf(extra.skillId) > -1 ? 10 : 0;
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, phase), CourseData_1.CourseHelpers.phaseEnd(course.distance, phase) + fudge);
            return regions.rmap(r => r.intersect(bounds));
        },
        filterNeq: notSupported,
        filterLt(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            (0, assert_1.assert)(phase > 0, 'phase == 0');
            const bounds = new Region_1.Region(0, CourseData_1.CourseHelpers.phaseStart(course.distance, phase));
            return regions.rmap(r => r.intersect(bounds));
        },
        filterLte(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const bounds = new Region_1.Region(0, CourseData_1.CourseHelpers.phaseEnd(course.distance, phase));
            return regions.rmap(r => r.intersect(bounds));
        },
        filterGt(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            (0, assert_1.assert)(phase < 3, 'phase > 2');
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, (phase + 1)), course.distance);
            return regions.rmap(r => r.intersect(bounds));
        },
        filterGte(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, phase), course.distance);
            return regions.rmap(r => r.intersect(bounds));
        }
    },
    phase_corner_random: random({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const phaseStart = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const phaseEnd = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const corners = course.corners
                .filter(c => (c.start >= phaseStart && c.start < phaseEnd) || (c.start + c.length >= phaseStart && c.start + c.length < phaseEnd))
                .map(c => new Region_1.Region(Math.max(c.start, phaseStart), Math.min(c.start + c.length, phaseEnd)));
            return regions.rmap(r => corners.map(c => r.intersect(c)));
        }
    }),
    phase_firsthalf: immediate({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const end = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const bounds = new Region_1.Region(start, start + (end - start) / 2);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    phase_firsthalf_random: random({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const end = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const bounds = new Region_1.Region(start, start + (end - start) / 2);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    phase_firstquarter: immediate({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const end = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const bounds = new Region_1.Region(start, start + (end - start) / 4);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    phase_firstquarter_random: random({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const end = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const bounds = new Region_1.Region(start, start + (end - start) / 4);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    phase_laterhalf: immediate({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const end = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const bounds = new Region_1.Region((start + end) / 2, end);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    phase_laterhalf_random: random({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const end = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const bounds = new Region_1.Region((start + end) / 2, end);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    phase_latter_half_straight_random: {
        samplePolicy: ActivationSamplePolicy_1.StraightRandomPolicy,
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, phase);
            const end = CourseData_1.CourseHelpers.phaseEnd(course.distance, phase);
            const bounds = new Region_1.Region((start + end) / 2, end);
            return regions.rmap(r => course.straights.map(s => r.intersect(s))).rmap(r => r.intersect(bounds));
        },
        filterNeq: notSupported,
        filterLt: notSupported,
        filterLte: notSupported,
        filterGt: notSupported,
        filterGte: notSupported
    },
    phase_random: random({
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, phase), CourseData_1.CourseHelpers.phaseEnd(course.distance, phase));
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    phase_straight_random: {
        samplePolicy: ActivationSamplePolicy_1.StraightRandomPolicy,
        filterEq(regions, phase, course, _, extra) {
            CourseData_1.CourseHelpers.assertIsPhase(phase);
            const phaseBounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, phase), CourseData_1.CourseHelpers.phaseEnd(course.distance, phase));
            return regions.rmap(r => course.straights.map(s => r.intersect(s))).rmap(r => r.intersect(phaseBounds));
        },
        filterNeq: notSupported,
        filterLt: notSupported,
        filterLte: notSupported,
        filterGt: notSupported,
        filterGte: notSupported
    },
    popularity: valueFilter((_0, _1, extra) => extra.popularity),
    post_number: (function () {
        function gateBlock(s, numUmas) {
            const gateNumber = s.gateRoll % numUmas; // modulo result guaranteed to be uniformly distributed due to the properties of s.gateRoll
            // see comment in RaceSolver.ts where gateRoll is initialized
            if (gateNumber < 9)
                return gateNumber;
            else
                return 1 + (24 - gateNumber) % 8;
        }
        return immediate({
            filterEq(regions, post, _0, _1, extra) {
                return [regions, (s) => gateBlock(s, extra.numUmas || 9) == post];
            },
            filterLte(regions, post, _0, _1, extra) {
                return [regions, (s) => gateBlock(s, extra.numUmas || 9) <= post];
            },
            filterGte(regions, post, _0, _1, extra) {
                return [regions, (s) => gateBlock(s, extra.numUmas || 9) >= post];
            }
        });
    })(),
    random_lot: immediate({
        filterEq(regions, lot, _0, _1, extra) {
            return [regions, (s) => s.randomLot < lot];
        }
    }),
    remain_distance: immediate({
        filterEq(regions, remain, course, _, extra) {
            const bounds = new Region_1.Region(course.distance - remain, course.distance - remain + 1);
            return regions.rmap(r => r.intersect(bounds));
        },
        filterLte(regions, remain, course, _, extra) {
            const bounds = new Region_1.Region(course.distance - remain, course.distance);
            return regions.rmap(r => r.intersect(bounds));
        },
        filterGte(regions, remain, course, _, extra) {
            const bounds = new Region_1.Region(0, course.distance - remain);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    rotation: valueFilter((course, _, extra) => course.turn),
    run_at_full_speed_random: random({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be run_at_full_speed_random==1');
            // TODO proc conditions are not known yet
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 3), course.distance);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    running_style: immediate({
        filterEq(regions, strategy, _, horse, extra) {
            HorseTypes_1.StrategyHelpers.assertIsStrategy(strategy);
            if (HorseTypes_1.StrategyHelpers.strategyMatches(horse.strategy, strategy)) {
                return regions;
            }
            else {
                return new Region_1.RegionList();
            }
        }
    }),
    running_style_count_same: exports.noopImmediate,
    running_style_count_same_rate: exports.noopImmediate,
    // these are used exclusively on debuffs, in which case they only get added to /us/ from the "other" perspective, in which case
    // we actually want them to active if /our/ strategy matches the condition
    // NB. this seems kind of questionable in general. perhaps a perspective member should be added to RaceParameters.
    // also, abusing valueFilter like this only works because these conditions are used like running_style_count_nige_otherself>=1
    // GLOBAL BUNDLE: evaluated against the OTHER runner (see RaceParameters.otherHorse)
    running_style_count_nige_otherself: valueFilter((_, _h, extra) => +HorseTypes_1.StrategyHelpers.strategyMatches(extra.otherHorse.strategy, HorseTypes_1.Strategy.Nige)),
    running_style_count_senko_otherself: valueFilter((_, _h, extra) => +HorseTypes_1.StrategyHelpers.strategyMatches(extra.otherHorse.strategy, HorseTypes_1.Strategy.Senkou)),
    running_style_count_sashi_otherself: valueFilter((_, _h, extra) => +HorseTypes_1.StrategyHelpers.strategyMatches(extra.otherHorse.strategy, HorseTypes_1.Strategy.Sasi)),
    running_style_count_oikomi_otherself: valueFilter((_, _h, extra) => +HorseTypes_1.StrategyHelpers.strategyMatches(extra.otherHorse.strategy, HorseTypes_1.Strategy.Oikomi)),
    running_style_equal_popularity_one: exports.noopImmediate,
    // TODO because we actually implement kakari now these should no longer be sectionRandom. unfortunately, it's not really clear what
    // a good way to implement these would be; tentatively considering some kind of publish/subscribe mechanism among `RaceSolver`s to
    // allow them to communicate.
    // this also applies to the temptation_count_behind/temptation_count_infront ones
    // also TODO: implement the _opponent ones
    running_style_temptation_count_nige: noopSectionRandom(2, 9),
    running_style_temptation_count_senko: noopSectionRandom(2, 9),
    running_style_temptation_count_sashi: noopSectionRandom(2, 9),
    running_style_temptation_count_oikomi: noopSectionRandom(2, 9),
    same_skill_horse_count: exports.noopImmediate,
    season: valueFilter((_0, _1, extra) => extra.season),
    slope: immediate({
        filterEq(regions, slopeType, course, _, extra) {
            (0, assert_1.assert)(slopeType == 0 || slopeType == 1 || slopeType == 2, 'slopeType');
            // Requires course.slopes is sorted by slope start— this is not always the case, since in course_data.json they are
            // (sometimes?) sorted first by uphill/downhill and then by start. They should be sorted when the course is loaded.
            (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(course.slopes), 'course slopes must be sorted by slope start');
            let lastEnd = 0;
            const slopes = course.slopes.filter(s => (slopeType != 2 && s.slope > 0) || (slopeType != 1 && s.slope < 0));
            const slopeR = slopeType == 0 ? slopes.map(s => {
                const r = new Region_1.Region(lastEnd, s.start);
                lastEnd = s.start + s.length;
                return r;
            }) : slopes.map(s => new Region_1.Region(s.start, s.start + s.length));
            if (slopeType == 0 && lastEnd != course.distance) {
                slopeR.push(new Region_1.Region(lastEnd, course.distance));
            }
            return regions.rmap(r => slopeR.map(s => r.intersect(s)));
        }
    }),
    straight_front_type: immediate({
        filterEq(regions, frontType, course, _, extra) {
            (0, assert_1.assert)(frontType == 1 || frontType == 2, 'frontType');
            const straights = course.straights.filter(s => s.frontType == frontType);
            return regions.rmap(r => straights.map(s => r.intersect(s)));
        }
    }),
    straight_random: {
        samplePolicy: ActivationSamplePolicy_1.StraightRandomPolicy,
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be straight_random==1');
            return regions.rmap(r => course.straights.map(s => r.intersect(s)));
        },
        filterNeq: notSupported,
        filterLt: notSupported,
        filterLte: notSupported,
        filterGt: notSupported,
        filterGte: notSupported
    },
    temptation_count: immediate({
        filterEq(regions, n, course, _, extra) {
            return [regions, (s) => s.temptationCount == n];
        }
    }),
    // see TODO for running_style_temptation_count_* above
    // these also have _opponent variants
    temptation_count_behind: noopSectionRandom(2, 9),
    temptation_count_infront: noopSectionRandom(2, 9),
    time: valueFilter((_0, _1, extra) => extra.time),
    track_id: valueFilter((course, _, extra) => course.raceTrackId),
    up_slope_random: random({
        filterEq(regions, one, course, _, extra) {
            (0, assert_1.assert)(one == 1, 'must be up_slope_random==1');
            const slopes = course.slopes.filter(s => s.slope > 0).map(s => new Region_1.Region(s.start, s.start + s.length));
            return regions.rmap(r => slopes.map(s => r.intersect(s)));
        }
    }),
    visiblehorse: exports.noopImmediate,
    weather: valueFilter((_0, _1, extra) => extra.weather)
});

},
"vendor/ActivationSamplePolicy": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllCornerRandomPolicy = exports.StraightRandomPolicy = exports.ErlangRandomPolicy = exports.LogNormalRandomPolicy = exports.UniformRandomPolicy = exports.DistributionRandomPolicy = exports.RandomPolicy = exports.ImmediatePolicy = void 0;
const Region_1 = require("./Region");
exports.ImmediatePolicy = Object.freeze({
    sample(regions, _0, _1) { return regions.slice(0, 1); },
    reconcile(other) { return other.reconcileImmediate(this); },
    reconcileImmediate(other) { return other; },
    reconcileDistributionRandom(other) { return other; },
    reconcileRandom(other) { return other; },
    reconcileStraightRandom(other) { return other; },
    reconcileAllCornerRandom(other) { return other; }
});
exports.RandomPolicy = Object.freeze({
    sample(regions, nsamples, rng) {
        if (regions.length == 0) {
            return [];
        }
        let acc = 0;
        const weights = regions.map(r => acc += r.end - r.start);
        const samples = [];
        for (let i = 0; i < nsamples; ++i) {
            const threshold = rng.uniform(acc);
            const region = regions.find((_, i) => weights[i] > threshold);
            samples.push(region.start + rng.uniform(region.end - region.start - 10));
        }
        return samples.map(pos => new Region_1.Region(pos, pos + 10));
    },
    reconcile(other) { return other.reconcileRandom(this); },
    reconcileImmediate(_) { return this; },
    reconcileDistributionRandom(other) { return this; },
    reconcileRandom(other) { return other; },
    reconcileStraightRandom(other) { return other; },
    reconcileAllCornerRandom(other) { return other; }
});
class DistributionRandomPolicy {
    sample(regions, nsamples, rng) {
        if (regions.length == 0) {
            return [];
        }
        const range = regions.reduce((acc, r) => acc + r.end - r.start, 0);
        const rs = regions.slice().sort((a, b) => a.start - b.start);
        const randoms = this.distribution(range, nsamples, rng);
        const samples = [];
        for (let i = 0; i < nsamples; ++i) {
            let pos = randoms[i];
            for (let j = 0;; j++) {
                pos += rs[j].start;
                if (pos > rs[j].end) {
                    pos -= rs[j].end;
                }
                else {
                    samples.push(new Region_1.Region(pos, rs[j].end));
                    break;
                }
            }
        }
        return samples;
    }
    reconcile(other) { return other.reconcileDistributionRandom(this); }
    reconcileImmediate(_) { return this; }
    reconcileDistributionRandom(other) {
        // this is, strictly speaking, probably not the right thing to do
        // probably this should be the joint probability distribution of `this` and `other`, but that is too complex to implement
        // TODO this is something of a stopgap measure anyway, since eventually we'd like to model most of the conditions that use
        // DistributionRandomPolicy with dynamic conditions using a Poisson process or something, which would make this obsolete
        // (this would also enable other features like cooldowns for distribution-random skills).
        return this;
    }
    // this is probably not exactly the right thing to do either, but the true random conditions do need to place a fixed trigger
    // statically ahead of time, uninfluenced by us. this means that the only alternatives are 1) this condition is coincidentally
    // fulfilled during the static random trigger or 2) the skill does not activate at all.
    // since the latter is not particularly interesting, it's safe to just ignore this sample policy and use only the true random one.
    reconcileRandom(other) { return other; }
    reconcileStraightRandom(other) { return other; }
    reconcileAllCornerRandom(other) { return other; }
}
exports.DistributionRandomPolicy = DistributionRandomPolicy;
class UniformRandomPolicy extends DistributionRandomPolicy {
    constructor() { super(); }
    distribution(upper, nsamples, rng) {
        const nums = [];
        for (let i = 0; i < nsamples; ++i) {
            nums.push(rng.uniform(upper));
        }
        return nums;
    }
}
exports.UniformRandomPolicy = UniformRandomPolicy;
class LogNormalRandomPolicy extends DistributionRandomPolicy {
    constructor(mu, sigma) {
        super();
        this.mu = mu;
        this.sigma = sigma;
    }
    distribution(upper, nsamples, rng) {
        // see <https://en.wikipedia.org/wiki/Box%E2%80%93Muller_transform>
        const nums = [], halfn = Math.ceil(nsamples / 2);
        for (let i = 0; i < halfn; ++i) {
            let x, y, r2;
            do {
                x = rng.random() * 2.0 - 1.0;
                y = rng.random() * 2.0 - 1.0;
                r2 = x * x + y * y;
            } while (r2 == 0.0 || r2 >= 1.0);
            const m = Math.sqrt(-2.0 * Math.log(r2) / r2) * this.sigma;
            const a = Math.exp(x * m + this.mu);
            const b = Math.exp(y * m + this.mu);
            nums.push(a, b);
        }
        // this is one of the more mathematically suspect parts of the whole endeavour. essentially we have a bunch of numbers `nums` in (0,+∞).
        // what we want is a bunch of numbers in [0,upper] with essentially the same skewness, excess kurtosis, etc as `nums`. the obvious way to do
        // that is to normalize nums to [0,1] and multiply that by `upper`. formerly we normalized to the observed min and max, but particularly
        // when `nsamples` is small this is not great. instead we estimate the 0.1th percentile and 99.9th percentile of values that we are likely
        // to see for a given μ and σ, and normalize to that. i am not completely sure that this is a reasonable thing to do.
        // 
        // i feel like there should be some way to do this directly and avoid this step while being more theoretically sound, but i haven't thought
        // of it yet.
        // 
        // the reason we have to do the scaling like this is because `upper` isn't known at the time the parameters are chosen, so we can't pick ones
        // that naturally go from 0 to ~upper.
        // 
        // the dumb part about this is that it makes μ meaningless obviously.
        // inverse CDF is e^(μ + σ√2 · erf⁻¹(2p - 1))
        // constants obtained via Mathematica `InverseErf[2 * 0.999 - 1] * Sqrt[2]`
        const min = Math.exp(this.mu + this.sigma * -3.09023), max = Math.exp(this.mu + this.sigma * 3.09023);
        const range = max - min;
        return nums.map(n => Math.floor(upper * Math.min(Math.max(n - min, 0) / range, 1.0)));
    }
}
exports.LogNormalRandomPolicy = LogNormalRandomPolicy;
class ErlangRandomPolicy extends DistributionRandomPolicy {
    constructor(k, lambda) {
        super();
        this.k = k;
        this.lambda = lambda;
    }
    distribution(upper, nsamples, rng) {
        const nums = [];
        for (let i = 0; i < nsamples; ++i) {
            let u = 1.0;
            for (let j = 0; j < this.k; ++j) {
                u *= rng.random();
            }
            const n = -Math.log(u) / this.lambda;
            nums.push(n);
        }
        // the comment in LogNormalRandomPolicy#distribution applies here as well, but much worse. there is no closed-form inverse CDF for an Erlang
        // distribution, so (and surely there's a better way to do this) we just pretend it's a chi-squared distribution with 2k and then use the
        // Wilson-Hilferty transformation to approximate it as a normal distribution. yes, this is pretty awful. in practice the approximation is
        // surprisingly okay, though i don't really feel good about this. im also not at all sure i didnt make some mistakes in the math, but testing
        // it numerically its remarkably close.
        // as with μ above, λ controls the scale of the distribution but we rescale everything anyway, so it is completely irrelevant.
        const min = this.k * Math.pow(1 - 1 / (9 * this.k) + -3.09023 * Math.sqrt(1 / (9 * this.k)), 3) / this.lambda, max = this.k * Math.pow(1 - 1 / (9 * this.k) + 3.09023 * Math.sqrt(1 / (9 * this.k)), 3) / this.lambda;
        const range = max - min;
        return nums.map(n => Math.floor(upper * Math.min(Math.max(n - min, 0) / range, 1.0)));
    }
}
exports.ErlangRandomPolicy = ErlangRandomPolicy;
exports.StraightRandomPolicy = Object.freeze({
    sample(regions, nsamples, rng) {
        // regular RandomPolicy weights regions by their length, so any given point has an equal chance to be chosen across all regions
        // StraightRandomPolicy first picks a region with equal chance regardless of length, and then picks a random point on that region
        if (regions.length == 0) {
            return [];
        }
        const samples = [];
        for (let i = 0; i < nsamples; ++i) {
            const r = regions[rng.uniform(regions.length)];
            samples.push(r.start + rng.uniform(r.end - r.start - 10));
        }
        return samples.map(pos => new Region_1.Region(pos, pos + 10));
    },
    reconcile(other) { return other.reconcileStraightRandom(this); },
    reconcileImmediate(_) { return this; },
    reconcileDistributionRandom(_) { return this; },
    reconcileRandom(_) { return this; },
    reconcileStraightRandom(other) { return other; },
    reconcileAllCornerRandom(other) { throw new Error('cannot reconcile StraightRandomPolicy with AllCornerRandomPolicy'); }
});
exports.AllCornerRandomPolicy = Object.freeze({
    placeTriggers(regions, rng) {
        const triggers = [];
        const candidates = regions.slice();
        candidates.sort((a, b) => a.start - b.start);
        while (triggers.length < 4 && candidates.length > 0) {
            const ci = rng.uniform(candidates.length);
            const c = candidates[ci];
            const start = c.start + rng.uniform(c.end - c.start - 10);
            // note that as each corner's end cannot come after the start of the next corner, this maintains that the candidates
            // are sorted by start
            if (start + 20 <= c.end) {
                candidates.splice(ci, 1, new Region_1.Region(start + 10, c.end));
            }
            else {
                candidates.splice(ci, 1);
            }
            candidates.splice(0, ci); // everything before this corner in the array is guaranteed to be before it in distance
            triggers.push(start);
        }
        // TODO support multiple triggers for skills with cooldown
        return new Region_1.Region(triggers[0], triggers[0] + 10); // guaranteed to be the earliest trigger since each trigger is placed after the last one
    },
    sample(regions, nsamples, rng) {
        const samples = [];
        for (let i = 0; i < nsamples; ++i) {
            samples.push(this.placeTriggers(regions, rng));
        }
        return samples;
    },
    reconcile(other) { return other.reconcileAllCornerRandom(this); },
    reconcileImmediate(_) { return this; },
    reconcileDistributionRandom(_) { return this; },
    reconcileRandom(_) { return this; },
    reconcileStraightRandom(_) { throw new Error('cannot reconcile StraightRandomPolicy with AllCornerRandomPolicy'); },
    reconcileAllCornerRandom(_) { return this; }
});

},
"vendor/ConditionParser": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeType = void 0;
exports.getParser = getParser;
const ActivationConditions_1 = require("./ActivationConditions");
class ParseError extends Error {
    constructor(msg) {
        super(msg);
    }
}
function isId(c) {
    return ('a'.charCodeAt(0) <= c && c <= 'z'.charCodeAt(0)) || ('0'.charCodeAt(0) <= c && c <= '9'.charCodeAt(0)) || c == '_'.charCodeAt(0);
}
var NodeType;
(function (NodeType) {
    NodeType[NodeType["Int"] = 0] = "Int";
    NodeType[NodeType["Cond"] = 1] = "Cond";
    NodeType[NodeType["Op"] = 2] = "Op";
})(NodeType || (exports.NodeType = NodeType = {}));
;
class IntValue {
    constructor(value) {
        this.lbp = 0;
        this.value = value;
    }
    led(state, left) {
        throw new ParseError('unexpected integer literal');
    }
    nud(state) {
        return { type: NodeType.Int, value: this.value };
    }
}
function getParser(conditions = ActivationConditions_1.Conditions, // as far as i can tell there's really no easy way to get this to work
operators = {
    and: ActivationConditions_1.AndOperator, // this is really stupid
    or: ActivationConditions_1.OrOperator,
    eq: ActivationConditions_1.EqOperator,
    neq: ActivationConditions_1.NeqOperator,
    lt: ActivationConditions_1.LtOperator,
    lte: ActivationConditions_1.LteOperator,
    gt: ActivationConditions_1.GtOperator,
    gte: ActivationConditions_1.GteOperator
}) {
    const Eof = Object.freeze({
        lbp: 0,
        led: (state, left) => { throw new ParseError('unexpected eof'); },
        nud: (state) => { throw new ParseError('unexpected eof'); }
    });
    class Identifier {
        constructor(value) {
            this.lbp = 0;
            this.value = value;
        }
        led(state, left) {
            throw new ParseError('unexpected identifier');
        }
        nud(state) {
            return { type: NodeType.Cond, cond: conditions[this.value] };
        }
    }
    class CmpOp {
        constructor(lbp, opclass) {
            this.lbp = lbp;
            this.opclass = opclass;
        }
        led(state, left) {
            if (left.type != NodeType.Cond)
                throw new ParseError('expected condition on left hand side of comparison');
            const right = expression(state, this.lbp);
            if (right.type != NodeType.Int)
                throw new ParseError('expected number on right hand side of comparison');
            return { type: NodeType.Op, op: new this.opclass(left.cond, right.value) };
        }
        nud(state) {
            throw new ParseError('expected expression');
        }
    }
    class LogicalOp {
        constructor(lbp, opclass) {
            this.lbp = lbp;
            this.opclass = opclass;
        }
        led(state, left) {
            if (left.type != NodeType.Op)
                throw new ParseError('expected comparison on left hand side of operator');
            const right = expression(state, this.lbp);
            if (right.type != NodeType.Op)
                throw new ParseError('expected comparison on right hand side of operator');
            return { type: NodeType.Op, op: new this.opclass(left.op, right.op) };
        }
        nud(state) {
            throw new ParseError('expected expression');
        }
    }
    const OperatorEq = Object.freeze(new CmpOp(30, operators.eq));
    const OperatorNeq = Object.freeze(new CmpOp(30, operators.neq));
    const OperatorLt = Object.freeze(new CmpOp(30, operators.lt));
    const OperatorLte = Object.freeze(new CmpOp(30, operators.lte));
    const OperatorGt = Object.freeze(new CmpOp(30, operators.gt));
    const OperatorGte = Object.freeze(new CmpOp(30, operators.gte));
    const OperatorAnd = Object.freeze(new LogicalOp(20, operators.and));
    const OperatorOr = Object.freeze(new LogicalOp(10, operators.or));
    function* tokenize(s) {
        var i = 0;
        while (i < s.length) {
            var c = s.charCodeAt(i);
            if ('0'.charCodeAt(0) <= c && c <= '9'.charCodeAt(0)) {
                var n = 0;
                while ('0'.charCodeAt(0) <= c && c <= '9'.charCodeAt(0)) {
                    n *= 10;
                    n += c - '0'.charCodeAt(0);
                    c = s.charCodeAt(++i);
                }
                yield new IntValue(n);
            }
            else if (isId(c)) {
                var idstart = i;
                while (isId(c)) {
                    c = s.charCodeAt(++i);
                }
                yield new Identifier(s.slice(idstart, i));
            }
            else
                switch (s[i]) {
                    case '=':
                        if (s[++i] != '=')
                            throw new ParseError('expected =');
                        ++i;
                        yield OperatorEq;
                        break;
                    case '!':
                        if (s[++i] != '=')
                            throw new ParseError('expected =');
                        ++i;
                        yield OperatorNeq;
                        break;
                    case '<':
                        if (s[++i] == '=') {
                            ++i;
                            yield OperatorLte;
                        }
                        else {
                            yield OperatorLt;
                        }
                        break;
                    case '>':
                        if (s[++i] == '=') {
                            ++i;
                            yield OperatorGte;
                        }
                        else {
                            yield OperatorGt;
                        }
                        break;
                    case '@':
                        yield OperatorOr;
                        ++i;
                        break;
                    case '&':
                        yield OperatorAnd;
                        ++i;
                        break;
                    default:
                        throw new ParseError('invalid character');
                }
        }
        return Eof;
    }
    function parseAny(tokens) {
        const state = { current: Eof, next: tokens.next().value, tokens: tokens };
        return expression(state, 0);
    }
    function parse(tokens) {
        const node = parseAny(tokens);
        if (node.type != NodeType.Op) {
            throw new ParseError('expected comparison or operator');
        }
        return node.op;
    }
    // top-down operator precedence parser (Pratt parser)
    // the grammar of the condition "language" is quite simple:
    //     Or ::= And '@' Or | And
    //     And ::= Cmp '&' And | Cmp
    //     Cmp ::= condition Op integer
    //     Op ::= '==' | '!=' | '>' | '>=' | '<' | '<='
    // there are no parenthesis nor any other way to control precedence
    function expression(state, rbp) {
        state.current = state.next;
        state.next = state.tokens.next().value;
        var left = state.current.nud(state);
        while (rbp < state.next.lbp) {
            state.current = state.next;
            state.next = state.tokens.next().value;
            left = state.current.led(state, left);
        }
        return left;
    }
    return { tokenize, parse, parseAny };
}

},
"vendor/CourseData": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseHelpers = exports.ThresholdStat = exports.Orientation = exports.DistanceType = exports.Surface = void 0;
const assert_1 = require("./assert");
var Surface;
(function (Surface) {
    Surface[Surface["Turf"] = 1] = "Turf";
    Surface[Surface["Dirt"] = 2] = "Dirt";
})(Surface || (exports.Surface = Surface = {}));
var DistanceType;
(function (DistanceType) {
    DistanceType[DistanceType["Short"] = 1] = "Short";
    DistanceType[DistanceType["Mile"] = 2] = "Mile";
    DistanceType[DistanceType["Mid"] = 3] = "Mid";
    DistanceType[DistanceType["Long"] = 4] = "Long";
})(DistanceType || (exports.DistanceType = DistanceType = {}));
var Orientation;
(function (Orientation) {
    Orientation[Orientation["Clockwise"] = 1] = "Clockwise";
    Orientation[Orientation["Counterclockwise"] = 2] = "Counterclockwise";
    Orientation[Orientation["UnusedOrientation"] = 3] = "UnusedOrientation";
    Orientation[Orientation["NoTurns"] = 4] = "NoTurns";
})(Orientation || (exports.Orientation = Orientation = {}));
var ThresholdStat;
(function (ThresholdStat) {
    ThresholdStat[ThresholdStat["Speed"] = 1] = "Speed";
    ThresholdStat[ThresholdStat["Stamina"] = 2] = "Stamina";
    ThresholdStat[ThresholdStat["Power"] = 3] = "Power";
    ThresholdStat[ThresholdStat["Guts"] = 4] = "Guts";
    ThresholdStat[ThresholdStat["Int"] = 5] = "Int";
})(ThresholdStat || (exports.ThresholdStat = ThresholdStat = {}));
const data_1 = require("./data");
var CourseHelpers;
(function (CourseHelpers) {
    function assertIsPhase(phase) {
        (0, assert_1.assert)(phase == 0 || phase == 1 || phase == 2 || phase == 3);
    }
    CourseHelpers.assertIsPhase = assertIsPhase;
    function assertIsSurface(surface) {
        (0, assert_1.assert)(Surface.hasOwnProperty(surface));
    }
    CourseHelpers.assertIsSurface = assertIsSurface;
    function assertIsDistanceType(distanceType) {
        (0, assert_1.assert)(DistanceType.hasOwnProperty(distanceType));
    }
    CourseHelpers.assertIsDistanceType = assertIsDistanceType;
    function assertIsOrientation(orientation) {
        (0, assert_1.assert)(Orientation.hasOwnProperty(orientation));
    }
    CourseHelpers.assertIsOrientation = assertIsOrientation;
    function isSortedByStart(arr) {
        // typescript seems to have some trouble inferring tuple types, presumably because it doesn't really
        // sufficiently distinguish tuples from arrays
        // so dance around a little bit to make it work
        const init = [true, -1];
        function isSorted(a, b) {
            return [a[0] && b.start > a[1], b.start];
        }
        return arr.reduce(isSorted, init)[0];
    }
    CourseHelpers.isSortedByStart = isSortedByStart;
    function phaseStart(distance, phase) {
        switch (phase) {
            case 0: return 0;
            case 1: return distance * 1 / 6;
            case 2: return distance * 2 / 3;
            case 3: return distance * 5 / 6;
        }
    }
    CourseHelpers.phaseStart = phaseStart;
    function phaseEnd(distance, phase) {
        switch (phase) {
            case 0: return distance * 1 / 6;
            case 1: return distance * 2 / 3;
            case 2: return distance * 5 / 6;
            case 3: return distance;
        }
    }
    CourseHelpers.phaseEnd = phaseEnd;
    function courseSpeedModifier(course, stats) {
        const statvalues = [0, stats.speed, stats.stamina, stats.power, stats.guts, stats.wisdom].map(x => Math.min(x, 901));
        return 1 + course.courseSetStatus.map(stat => (1 + Math.floor(statvalues[stat] / 300.01)) * 0.05).reduce((a, b) => a + b, 0) / Math.max(course.courseSetStatus.length, 1);
    }
    CourseHelpers.courseSpeedModifier = courseSpeedModifier;
    function getCourse(courseId) {
        const course = data_1.courses[courseId];
        if (!isSortedByStart(course.slopes))
            course.slopes.sort((a, b) => a.start - b.start);
        Object.keys(course).forEach(k => Object.freeze(course[k]));
        return Object.freeze(course);
    }
    CourseHelpers.getCourse = getCourse;
})(CourseHelpers || (exports.CourseHelpers = CourseHelpers = {}));

},
"vendor/HorseTypes": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StrategyHelpers = exports.Aptitude = exports.Strategy = void 0;
const assert_1 = require("./assert");
var Strategy;
(function (Strategy) {
    Strategy[Strategy["Nige"] = 1] = "Nige";
    Strategy[Strategy["Senkou"] = 2] = "Senkou";
    Strategy[Strategy["Sasi"] = 3] = "Sasi";
    Strategy[Strategy["Oikomi"] = 4] = "Oikomi";
    Strategy[Strategy["Oonige"] = 5] = "Oonige";
})(Strategy || (exports.Strategy = Strategy = {}));
var Aptitude;
(function (Aptitude) {
    Aptitude[Aptitude["S"] = 0] = "S";
    Aptitude[Aptitude["A"] = 1] = "A";
    Aptitude[Aptitude["B"] = 2] = "B";
    Aptitude[Aptitude["C"] = 3] = "C";
    Aptitude[Aptitude["D"] = 4] = "D";
    Aptitude[Aptitude["E"] = 5] = "E";
    Aptitude[Aptitude["F"] = 6] = "F";
    Aptitude[Aptitude["G"] = 7] = "G";
})(Aptitude || (exports.Aptitude = Aptitude = {}));
var StrategyHelpers;
(function (StrategyHelpers) {
    function assertIsStrategy(strategy) {
        (0, assert_1.assert)(Strategy.hasOwnProperty(strategy));
    }
    StrategyHelpers.assertIsStrategy = assertIsStrategy;
    function strategyMatches(s1, s2) {
        return s1 == s2 || (s1 == Strategy.Nige && s2 == Strategy.Oonige) || (s1 == Strategy.Oonige && s2 == Strategy.Nige);
    }
    StrategyHelpers.strategyMatches = strategyMatches;
})(StrategyHelpers || (exports.StrategyHelpers = StrategyHelpers = {}));

},
"vendor/HpPolicy": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameHpPolicy = exports.NoopHpPolicy = void 0;
const CourseData_1 = require("./CourseData");
exports.NoopHpPolicy = {
    init(_) { },
    tick(_0, _1) { },
    remainingHp() { return 1.0; },
    hpRatioRemaining() { return 1.0; },
    recover(_) { },
    getLastSpurtPair(_0, maxSpeed, _1) { return [-1, maxSpeed]; }
};
const HpStrategyCoefficient = Object.freeze([0, 0.95, 0.89, 1.0, 0.995, 0.86]);
const HpConsumptionGroundModifier = Object.freeze([
    [],
    [0, 1.0, 1.0, 1.02, 1.02],
    [0, 1.0, 1.0, 1.01, 1.02]
].map(o => Object.freeze(o)));
class GameHpPolicy {
    constructor(course, ground, rng) {
        this.distance = course.distance;
        this.baseSpeed = 20.0 - (course.distance - 2000) / 1000.0;
        this.groundModifier = HpConsumptionGroundModifier[course.surface][ground];
        this.rng = rng;
        this.maxHp = 1.0; // the first round of skill activations happens before init() is called (so we can get the correct stamina after greens)
        this.hp = 1.0; // but there are some conditions that access HpPolicy methods which can run in the first round (e.g. is_hp_empty_onetime)
        // so we have to be "initialized enough" for them
    }
    init(horse) {
        this.maxHp = 0.8 * HpStrategyCoefficient[horse.strategy] * horse.stamina + this.distance;
        this.hp = this.maxHp;
        this.gutsModifier = 1.0 + 200.0 / Math.sqrt(600.0 * horse.guts);
        this.competeTopModifier = horse.strategy == 5 ? [3.5, 7.7] : [1.4, 3.6];
        this.subparAcceptChance = Math.round((15.0 + 0.05 * horse.wisdom) * 1000);
    }
    getStatusModifier(state) {
        let modifier = 1.0;
        if (state.isPaceDown) {
            modifier *= 0.6;
        }
        if (state.isDownhillMode) {
            modifier *= 0.4;
        }
        // GLOBAL BUNDLE: while competing for the lead the rush multiplier is folded into the
        // spot-struggle table instead of stacking with it.
        if (state.isItidoriarasoi) {
            modifier *= this.competeTopModifier[+state.isKakari];
        }
        if (state.isKakari && !state.isItidoriarasoi) {
            modifier *= 1.6;
        }
        return modifier;
    }
    hpPerSecond(state, velocity) {
        const gutsModifier = state.phase >= 2 ? this.gutsModifier : 1.0;
        return 20.0 * Math.pow(velocity - this.baseSpeed + 12.0, 2) / 144.0 *
            this.getStatusModifier(state) * this.groundModifier * gutsModifier;
    }
    tick(state, dt) {
        // NOTE unsure whether hp is consumed by `amount*dt` per frame or `amount` once every second
        // i think it is actually the latter
        this.hp -= this.hpPerSecond(state, state.currentSpeed) * dt;
    }
    remainingHp() {
        return this.hp;
    }
    hpRatioRemaining() {
        return Math.max(0.0, this.hp / this.maxHp);
    }
    recover(modifier) {
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * modifier);
    }
    getLastSpurtPair(state, maxSpeed, baseTargetSpeed2) {
        const maxDist = this.distance - CourseData_1.CourseHelpers.phaseStart(this.distance, 2);
        const s = (maxDist - 60) / maxSpeed;
        const lastleg = { phase: 2, isPaceDown: false, isDownhillMode: false, isItidoriarasoi: false, isKakari: false };
        if (this.hp >= this.hpPerSecond(lastleg, maxSpeed) * s) {
            return [-1, maxSpeed];
        }
        const candidates = [];
        const remainDistance = this.distance - 60 - state.pos;
        for (let speed = maxSpeed - 0.1; speed >= baseTargetSpeed2; speed -= 0.1) {
            // solve:
            //   s1 * speed + s2 * baseTargetSpeed2 = remainDistance
            //   s2 = (remainDistance - s1 * speed) / baseTargetSpeed2
            // for s1
            const spurtDuration = Math.min(remainDistance / speed, Math.max(0, (baseTargetSpeed2 * this.hp - this.hpPerSecond(lastleg, baseTargetSpeed2) * remainDistance) /
                (baseTargetSpeed2 * this.hpPerSecond(lastleg, speed) - this.hpPerSecond(lastleg, baseTargetSpeed2) * speed)));
            const spurtDistance = spurtDuration * speed + 60;
            candidates.push([this.distance - spurtDistance, speed]);
        }
        if (candidates.length == 0) {
            // maxSpeed - 0.1 < baseTargetSpeed2. this can happen if the uma has very low speed, e.g. 1
            // not clear what the correct thing to do actually is, but opt for never starting spurt
            return [this.distance, maxSpeed];
        }
        candidates.sort((a, b) => ((a[0] - state.pos) / baseTargetSpeed2 + (this.distance - a[0]) / a[1]) -
            ((b[0] - state.pos) / baseTargetSpeed2 + (this.distance - b[0]) / b[1]));
        for (let i = 0; i < candidates.length; ++i) {
            if (this.rng.uniform(100000) <= this.subparAcceptChance) {
                return candidates[i];
            }
        }
        return candidates[candidates.length - 1];
    }
}
exports.GameHpPolicy = GameHpPolicy;

},
"vendor/RaceParameters": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Grade = exports.Time = exports.Season = exports.Weather = exports.GroundCondition = void 0;
var GroundCondition;
(function (GroundCondition) {
    GroundCondition[GroundCondition["Good"] = 1] = "Good";
    GroundCondition[GroundCondition["Yielding"] = 2] = "Yielding";
    GroundCondition[GroundCondition["Soft"] = 3] = "Soft";
    GroundCondition[GroundCondition["Heavy"] = 4] = "Heavy";
})(GroundCondition || (exports.GroundCondition = GroundCondition = {}));
var Weather;
(function (Weather) {
    Weather[Weather["Sunny"] = 1] = "Sunny";
    Weather[Weather["Cloudy"] = 2] = "Cloudy";
    Weather[Weather["Rainy"] = 3] = "Rainy";
    Weather[Weather["Snowy"] = 4] = "Snowy";
})(Weather || (exports.Weather = Weather = {}));
var Season;
(function (Season) {
    Season[Season["Spring"] = 1] = "Spring";
    Season[Season["Summer"] = 2] = "Summer";
    Season[Season["Autumn"] = 3] = "Autumn";
    Season[Season["Winter"] = 4] = "Winter";
    Season[Season["Sakura"] = 5] = "Sakura";
})(Season || (exports.Season = Season = {}));
var Time;
(function (Time) {
    Time[Time["NoTime"] = 0] = "NoTime";
    Time[Time["Morning"] = 1] = "Morning";
    Time[Time["Midday"] = 2] = "Midday";
    Time[Time["Evening"] = 3] = "Evening";
    Time[Time["Night"] = 4] = "Night";
})(Time || (exports.Time = Time = {}));
var Grade;
(function (Grade) {
    Grade[Grade["G1"] = 100] = "G1";
    Grade[Grade["G2"] = 200] = "G2";
    Grade[Grade["G3"] = 300] = "G3";
    Grade[Grade["OP"] = 400] = "OP";
    Grade[Grade["PreOP"] = 700] = "PreOP";
    Grade[Grade["Maiden"] = 800] = "Maiden";
    Grade[Grade["Debut"] = 900] = "Debut";
    Grade[Grade["Daily"] = 999] = "Daily";
})(Grade || (exports.Grade = Grade = {}));

},
"vendor/RaceSolver": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RaceSolver = exports.FUNC_SCALING = exports.SkillTarget = exports.SkillRarity = exports.SkillType = exports.Perspective = exports.CompensatedAccumulator = exports.Timer = void 0;
exports.baseSpeed = baseSpeed;
exports.baseTargetSpeed = baseTargetSpeed;
exports.lastSpurtSpeed = lastSpurtSpeed;
exports.isTarget = isTarget;
const assert_1 = require("./assert");
const HorseTypes_1 = require("./HorseTypes");
const CourseData_1 = require("./CourseData");
const Random_1 = require("./Random");
// Vendored from alpha123/uma-skill-tools (GPL-3.0-or-later). Sections marked
// "GLOBAL BUNDLE" reproduce behaviour of the deployed umalator-global worker that
// is not in the public source yet: per-skill RNG streams, duration / modifier
// scaling (incl. unique level), tag-gated activation counters, spot struggle
// (位置取り争い, "itidoriarasoi") and the raw-power based Fully Charged hook.
var Speed;
(function (Speed) {
    Speed.StrategyPhaseCoefficient = Object.freeze([
        [], // strategies start numbered at 1
        [1.0, 0.98, 0.962],
        [0.978, 0.991, 0.975],
        [0.938, 0.998, 0.994],
        [0.931, 1.0, 1.0],
        [1.063, 0.962, 0.95]
    ].map(a => Object.freeze(a)));
    Speed.DistanceProficiencyModifier = Object.freeze([1.05, 1.0, 0.9, 0.8, 0.6, 0.4, 0.2, 0.1]);
})(Speed || (Speed = {}));
function baseSpeed(course) {
    return 20.0 - (course.distance - 2000) / 1000.0;
}
function baseTargetSpeed(horse, course, phase) {
    return baseSpeed(course) * Speed.StrategyPhaseCoefficient[horse.strategy][phase] +
        +(phase == 2) * Math.sqrt(500.0 * horse.speed) *
            Speed.DistanceProficiencyModifier[horse.distanceAptitude] *
            0.002;
}
function lastSpurtSpeed(horse, course) {
    // The Guts term is live on Global since the 2025-11-11 balance patch.
    return (baseTargetSpeed(horse, course, 2) + 0.01 * baseSpeed(course)) * 1.05 +
        Math.sqrt(500.0 * horse.speed) * Speed.DistanceProficiencyModifier[horse.distanceAptitude] * 0.002 +
        Math.pow(450.0 * horse.guts, 0.597) * 0.0001;
}
var Acceleration;
(function (Acceleration) {
    Acceleration.StrategyPhaseCoefficient = Object.freeze([
        [],
        [1.0, 1.0, 0.996],
        [0.985, 1.0, 0.996],
        [0.975, 1.0, 1.0],
        [0.945, 1.0, 0.997],
        [1.17, 0.94, 0.956]
    ].map(a => Object.freeze(a)));
    Acceleration.GroundTypeProficiencyModifier = Object.freeze([1.05, 1.0, 0.9, 0.8, 0.7, 0.5, 0.3, 0.1]);
    Acceleration.DistanceProficiencyModifier = Object.freeze([1.0, 1.0, 1.0, 1.0, 1.0, 0.6, 0.5, 0.4]);
})(Acceleration || (Acceleration = {}));
const BaseAccel = 0.0006;
const UphillBaseAccel = 0.0004;
function baseAccel(baseAccel, horse, phase) {
    return baseAccel * Math.sqrt(500.0 * horse.power) *
        Acceleration.StrategyPhaseCoefficient[horse.strategy][phase] *
        Acceleration.GroundTypeProficiencyModifier[horse.surfaceAptitude] *
        Acceleration.DistanceProficiencyModifier[horse.distanceAptitude];
}
const PhaseDeceleration = [-1.2, -0.8, -1.0];
var PositionKeep;
(function (PositionKeep) {
    PositionKeep.BaseMinimumThreshold = Object.freeze([0, 0, 3.0, 6.5, 7.5]);
    PositionKeep.BaseMaximumThreshold = Object.freeze([0, 0, 5.0, 7.0, 8.0]);
    function courseFactor(distance) {
        return 0.0008 * (distance - 1000) + 1.0;
    }
    PositionKeep.courseFactor = courseFactor;
    function minThreshold(strategy, distance) {
        // senkou minimum threshold is a constant 3.0 independent of the course factor for some reason
        return PositionKeep.BaseMinimumThreshold[strategy] * (strategy == HorseTypes_1.Strategy.Senkou ? 1.0 : courseFactor(distance));
    }
    PositionKeep.minThreshold = minThreshold;
    function maxThreshold(strategy, distance) {
        return PositionKeep.BaseMaximumThreshold[strategy] * courseFactor(distance);
    }
    PositionKeep.maxThreshold = maxThreshold;
})(PositionKeep || (PositionKeep = {}));
// these are commonly initialized with a negative number and then checked >= 0 to see if a duration is up
// (the reason for doing that instead of initializing with 0 and then checking against the duration is if
// the code that checks for the duration expiring is separate from the code that initializes the timer and
// has to deal with different durations)
class Timer {
    constructor(t) {
        this.t = t;
    }
}
exports.Timer = Timer;
// kahan-babuška-neumaier sum since we are specifically interested in the property that for any sequence
// a₀…aₙ adding aᵢ in any order interleaved with -aᵢ in any other order always results in acc+err == 0.0
// strictly speaking, i'm not sure this guarantees that, but in practice it does very well
class CompensatedAccumulator {
    constructor(acc, err = 0.0) {
        this.acc = acc;
        this.err = err;
    }
    add(n) {
        const t = this.acc + n;
        if (Math.abs(this.acc) >= Math.abs(n)) {
            this.err += (this.acc - t) + n;
        }
        else {
            this.err += (n - t) + this.acc;
        }
        this.acc = t;
    }
}
exports.CompensatedAccumulator = CompensatedAccumulator;
var Perspective;
(function (Perspective) {
    Perspective[Perspective["Self"] = 1] = "Self";
    Perspective[Perspective["Other"] = 2] = "Other";
    Perspective[Perspective["Any"] = 3] = "Any";
})(Perspective || (exports.Perspective = Perspective = {}));
var SkillType;
(function (SkillType) {
    SkillType[SkillType["Noop"] = 0] = "Noop";
    SkillType[SkillType["SpeedUp"] = 1] = "SpeedUp";
    SkillType[SkillType["StaminaUp"] = 2] = "StaminaUp";
    SkillType[SkillType["PowerUp"] = 3] = "PowerUp";
    SkillType[SkillType["GutsUp"] = 4] = "GutsUp";
    SkillType[SkillType["WisdomUp"] = 5] = "WisdomUp";
    SkillType[SkillType["Recovery"] = 9] = "Recovery";
    SkillType[SkillType["MultiplyStartDelay"] = 10] = "MultiplyStartDelay";
    SkillType[SkillType["ExtendKakari"] = 13] = "ExtendKakari";
    SkillType[SkillType["SetStartDelay"] = 14] = "SetStartDelay";
    SkillType[SkillType["CurrentSpeed"] = 21] = "CurrentSpeed";
    SkillType[SkillType["CurrentSpeedWithNaturalDeceleration"] = 22] = "CurrentSpeedWithNaturalDeceleration";
    SkillType[SkillType["TargetSpeed"] = 27] = "TargetSpeed";
    SkillType[SkillType["LaneMoveSpeed"] = 28] = "LaneMoveSpeed";
    SkillType[SkillType["ChangeTargetLane"] = 35] = "ChangeTargetLane";
    SkillType[SkillType["ModifyKakariChance"] = 29] = "ModifyKakariChance";
    SkillType[SkillType["Accel"] = 31] = "Accel";
    SkillType[SkillType["ActivateRandomGold"] = 37] = "ActivateRandomGold";
    SkillType[SkillType["ExtendEvolvedDuration"] = 42] = "ExtendEvolvedDuration";
})(SkillType || (exports.SkillType = SkillType = {}));
var SkillRarity;
(function (SkillRarity) {
    SkillRarity[SkillRarity["White"] = 1] = "White";
    SkillRarity[SkillRarity["Gold"] = 2] = "Gold";
    SkillRarity[SkillRarity["Unique"] = 3] = "Unique";
    SkillRarity[SkillRarity["Evolution"] = 6] = "Evolution";
})(SkillRarity || (exports.SkillRarity = SkillRarity = {}));
var SkillTarget;
(function (SkillTarget) {
    SkillTarget[SkillTarget["Self"] = 1] = "Self";
    SkillTarget[SkillTarget["All"] = 2] = "All";
    SkillTarget[SkillTarget["InFov"] = 4] = "InFov";
    SkillTarget[SkillTarget["AheadOfPosition"] = 7] = "AheadOfPosition";
    SkillTarget[SkillTarget["AheadOfSelf"] = 9] = "AheadOfSelf";
    SkillTarget[SkillTarget["BehindSelf"] = 10] = "BehindSelf";
    SkillTarget[SkillTarget["AllAllies"] = 11] = "AllAllies";
    SkillTarget[SkillTarget["EnemyStrategy"] = 18] = "EnemyStrategy";
    SkillTarget[SkillTarget["KakariAhead"] = 19] = "KakariAhead";
    SkillTarget[SkillTarget["KakariBehind"] = 20] = "KakariBehind";
    SkillTarget[SkillTarget["KakariStrategy"] = 21] = "KakariStrategy";
    SkillTarget[SkillTarget["UmaId"] = 22] = "UmaId";
    SkillTarget[SkillTarget["UsedRecovery"] = 23] = "UsedRecovery";
})(SkillTarget || (exports.SkillTarget = SkillTarget = {}));
function isTarget(self, targetType) {
    return targetType == SkillTarget.All || self == Perspective.Any || ((self == Perspective.Self) == (targetType == SkillTarget.Self));
}
/** Special scaling mode: the value comes from a function of the race state (engine-internal hooks). */
exports.FUNC_SCALING = 9999;
function noop(x) { }
/** GLOBAL BUNDLE: djb2-style hash used to derive a per-skill RNG stream from the solver seed. */
function skillIdHash(skillId) {
    return skillId.split('').reduce((acc, ch) => (acc * 33) ^ ch.charCodeAt(0), 5381);
}
class RaceSolver {
    constructor(params) {
        // clone since green skills may modify the stat values
        this.horse = Object.assign({}, params.horse);
        this.course = params.course;
        this.hp = params.hp;
        this.pacer = params.pacer || null;
        this.rng = params.rng;
        this.pendingSkills = params.skills.slice(); // copy since we remove from it
        this.pendingRemoval = new Set();
        this.usedSkills = new Set();
        // GLOBAL BUNDLE: per-skill RNG streams derived from one seed pair
        const skillSeed = this.rng.pair();
        this.skillRngs = new Map(params.skills.map(s => {
            const h = skillIdHash(s.skillId);
            return [s.skillId, new Random_1.Rule30CARng(skillSeed[0] ^ h, skillSeed[1] ^ h)];
        }));
        this.paceEffectRng = new Random_1.Rule30CARng(this.rng.int32());
        this.timers = [];
        this.accumulatetime = this.getNewTimer();
        // bit of a hack because implementing post_number is surprisingly annoying, since we don't have RaceParameters.numUmas available here
        // and can't draw random numbers in the conditions. instead what we do is draw a random number here that decides the gate, and then
        // in the post_number dynamic condition we mod that by the number of umas to figure out our starting position, and then figure out
        // which gate block that is in. however, n%k is not in general uniformly distributed for a random n, and we can't/don't want to instantiate
        // a new rng instance in the dynamic condition for rejection sampling. fortunately n%k IS uniformly distributed when n_max ≡ k - 1 (mod k)
        // the smallest n_max where that is true for every k in [1,18] is lcm(1, 2, … 18) - 1 (n_max ≡ k-1 (mod k) means k divides n_max+1. the
        // smallest n_max where this is true for every k = 1, 2, … 18 is lcm(1, 2, … 18) - 1), which is 12252239. since PRNG#uniform excludes its
        // upper bound, just generate up to lcm(1, 2, … 18) = 12252240
        this.gateRoll = this.rng.uniform(12252240);
        this.randomLot = this.rng.uniform(100);
        this.phase = 0;
        this.nextPhaseTransition = CourseData_1.CourseHelpers.phaseStart(this.course.distance, 1);
        this.activeTargetSpeedSkills = [];
        this.activeCurrentSpeedSkills = [];
        this.activeAccelSkills = [];
        this.activeLaneSkills = [];
        this.fixedLane = null;
        this.lane = 0;
        this.laneSpeed = 0;
        this.laneMoved = false;
        this.laneReturn = false;
        this.assumeLaneMove = !!params.assumeLaneMove;
        this.activateCount = [0, 0, 0];
        this.activateCountLastFrame = 0;
        this.activateCountThisFrame = 0;
        this.activateCountHeal = 0;
        this.activateCountHealLastFrame = 0;
        this.activateCountHealThisFrame = 0;
        this.activateCountTagGroup6 = 0;
        this.activateCountLaterHalf = 0;
        this.onSkillActivate = params.onSkillActivate || noop;
        this.onSkillDeactivate = params.onSkillDeactivate || noop;
        this.sectionLength = this.course.distance / 24.0;
        this.isItidoriarasoi = false;
        this.isPaceDown = false;
        this.posKeepMinThreshold = PositionKeep.minThreshold(this.horse.strategy, this.course.distance);
        this.posKeepMaxThreshold = PositionKeep.maxThreshold(this.horse.strategy, this.course.distance);
        this.posKeepCooldown = this.getNewTimer();
        // NB. in the actual game, position keep continues for 10 sections. however we're really only interested in pace down at
        // the beginning, which is somewhat predictable. arbitrarily cap at 5.
        this.posKeepEnd = this.sectionLength * 5.0;
        this.posKeepSpeedCoef = 1.0;
        if (HorseTypes_1.StrategyHelpers.strategyMatches(this.horse.strategy, HorseTypes_1.Strategy.Nige) || this.pacer == null) {
            this.updatePositionKeep = noop;
        }
        else {
            this.updatePositionKeep = this.updatePositionKeepNonNige;
        }
        this.modifiers = {
            targetSpeed: new CompensatedAccumulator(0.0),
            currentSpeed: new CompensatedAccumulator(0.0),
            accel: new CompensatedAccumulator(0.0),
            oneFrameAccel: 0.0,
            specialSkillDurationScaling: 1.0,
            kakariChance: 0.0
        };
        // must come before the first round of skill activations so concen etc can modify it
        this.startDelay = 0.1 * this.rng.random();
        if (this.pacer) {
            this.pacer.startDelay = 0.0;
            // NB. we skip updating the pacer in step() below if accumulatetime < dt so this effectively just synchronizes start times.
            // not entirely sure this is the correct thing to do, but i consider it somewhat logical to minimize rng-start-delay introduced
            // differences that we're not particularly interested in.
        }
        this.pos = 0.0;
        this.accel = 0.0;
        this.currentSpeed = 3.0;
        this.targetSpeed = 0.85 * baseSpeed(this.course);
        this.processSkillActivations(); // activate gate skills (must come before setting minimum speed because green skills can modify guts)
        this.minSpeed = 0.85 * baseSpeed(this.course) + Math.sqrt(200.0 * this.horse.guts) * 0.001;
        this.startDash = true;
        this.modifiers.accel.add(24.0); // start dash accel
        // comes after skill activations because if we start on a hill int greens affect our downhill mode check
        this.initHills();
        // similarly this must also come after the first round of skill activations
        this.baseTargetSpeed = [0, 1, 2].map(phase => baseTargetSpeed(this.horse, this.course, phase));
        this.lastSpurtSpeed = lastSpurtSpeed(this.horse, this.course);
        this.lastSpurtTransition = -1;
        // roll for section first and then do the check second to avoid rolling the rng a data-dependent number of times
        // i.e., if we did the obvious thing and did if (kakariCheck(rng)) { kakariStart = f(rng); } then the rng advances
        // a different number of times depending on wisdom, whereas in this order it always advances twice
        this.kakariStart = (2 + this.rng.uniform(7)) * this.sectionLength;
        if (this.rng.random() > Math.pow(0.65 / Math.log10(0.1 * this.horse.wisdom + 1), 2) + this.modifiers.kakariChance) {
            this.kakariStart = this.course.distance + 9999;
        }
        // the way this works in the game is that it rolls for kakari to end every 3 seconds (max 12s), and then after exiting re-applies kakari
        // for the duration of any kakari debuffs
        // however, the kakari exit roll is not dependent on any runtime race information nor any horse/course/etc data. thus there's no difference
        // between rolling k times here and instantiating a hypothetical kakariRng and rolling that k times at runtime. a corollary of this is that
        // it doesn't matter whether we apply kakari debuffs after exiting or just extend the timer.
        this.kakariDuration = 3.0 * [0.0, this.rng.random(), this.rng.random(), this.rng.random(), 1.0].findIndex(x => x > 0.45);
        this.kakariTimer = this.getNewTimer();
        this.isKakari = false;
        this.temptationCount = 0;
        this.sectionModifier = Array.from({ length: 24 }, () => {
            const max = this.horse.wisdom / 5500.0 * Math.log10(this.horse.wisdom * 0.1);
            const factor = (max - 0.65 + this.rng.random() * 0.65) / 100.0;
            return baseSpeed(this.course) * factor;
        });
        this.sectionModifier.push(0.0); // last tick after the race is done, or in a comparison in case one uma runs off the end of the track
        this.hp.init(this.horse);
        this.baseAccel = [0, 1, 2, 0, 1, 2].map((phase, i) => baseAccel(i > 2 ? UphillBaseAccel : BaseAccel, this.horse, phase));
    }
    initHills() {
        // note that slopes are not always sorted by start location in course_data.json
        // sometimes (?) they are sorted by hill type and then by start
        // require this here because the code relies on encountering them sequentially
        (0, assert_1.assert)(CourseData_1.CourseHelpers.isSortedByStart(this.course.slopes), 'slopes must be sorted by start location');
        this.nHills = this.course.slopes.length;
        this.hillStart = this.course.slopes.map(s => s.start).reverse();
        this.hillEnd = this.course.slopes.map(s => s.start + s.length).reverse();
        this.hillIdx = -1;
        // keep separate rng instances for each hill so that they don't affect each others' downhill procs
        // e.g. consider the case of having a single hillRng instance and a downhill speed skill procs. you'll spend less time on that hill and
        // therefore roll the hill rng fewer times, which will then affect the next hill, and this could cause the bashin gain for the downhill
        // speed skill to look larger or smaller than it actually is.
        this.hillRng = this.course.slopes.map(_ => new Random_1.Rule30CARng(this.rng.int32(), this.rng.int32()));
        this.downhillTimer = this.getNewTimer();
        if (this.hillStart.length > 0 && this.hillStart[this.hillStart.length - 1] == 0) {
            this.hillIdx = 0;
            this.slopePer = this.course.slopes[0].slope;
            this.downhillTimer.t = 0;
            this.downhillCheck(this.hillRng[0].random());
            this.hillStart.pop();
        }
        else {
            this.slopePer = 0;
        }
    }
    getNewTimer(t = 0) {
        const tm = new Timer(t);
        this.timers.push(tm);
        return tm;
    }
    getMaxSpeed() {
        if (this.startDash) {
            // target speed can be below 0.85 * BaseSpeed for non-runners if there is a hill at the start of the course
            // in this case you actually don't exit start dash until your target speed is high enough to be over 0.85 * BaseSpeed
            return Math.min(this.targetSpeed, 0.85 * baseSpeed(this.course));
        }
        else if (this.currentSpeed + this.modifiers.oneFrameAccel > this.targetSpeed) {
            return 9999.0; // allow decelerating if targetSpeed drops
        }
        else {
            return this.targetSpeed;
        }
        // technically, there's a hard cap of 30m/s, but there's no way to actually hit that without implementing the Pace Up Ex position keep mode
    }
    step(dt) {
        // velocity verlet integration
        // do this half-step update of velocity (halfv) because during the start dash acceleration depends on velocity
        // (ie, velocity is given by the following system of differential equations)
        //
        // x′(t + Δt) = x′(t) + Δt * x′′(t + Δt)
        //               ⎧ baseAccel(horse) + accelSkillModifier + 24.0	if x′(t) < 0.85 * baseSpeed(course)
        // x′′(t + Δt) = ⎨
        //               ⎩ baseAccel(horse) + accelSkillModifier		if x′(t) ≥ 0.85 * baseSpeed(course)
        //
        // i dont actually know anything about numerical analysis but i saw this on the internet
        if (this.accumulatetime.t < this.startDelay) {
            const partialFrame = this.startDelay - this.accumulatetime.t;
            if (partialFrame < dt) {
                this.timers.forEach(tm => tm.t += partialFrame);
                dt -= partialFrame;
            }
            else {
                // still must progress timers
                this.timers.forEach(tm => tm.t += dt);
                return;
            }
        }
        if (this.pos < this.posKeepEnd && this.pacer != null) {
            this.pacer.step(dt);
        }
        const halfv = Math.min(this.currentSpeed + 0.5 * dt * this.accel, this.getMaxSpeed());
        let displacement = halfv + this.modifiers.currentSpeed.acc + this.modifiers.currentSpeed.err;
        // CMCOMPS: away from the rail a corner is longer (each corner taken as a quarter turn:
        // radius = length / (π/2); 1 course width = 11.25m), so less of the course is covered
        if (this.lane > 0) {
            const c = this.course.corners.find((k) => this.pos >= k.start && this.pos < k.start + k.length);
            if (c) {
                const r = c.length / (Math.PI / 2);
                displacement *= r / (r + this.lane * 11.25);
            }
        }
        this.pos += displacement * dt;
        this.hp.tick(this, dt);
        this.timers.forEach(tm => tm.t += dt);
        this.updateHills();
        this.updatePhase();
        this.processSkillActivations();
        this.updateKakari();
        this.updatePositionKeep();
        this.updateLastSpurtState();
        this.updateLane(dt);
        this.updateTargetSpeed();
        this.applyForces();
        this.currentSpeed = Math.min(halfv + 0.5 * dt * this.accel + this.modifiers.oneFrameAccel, this.getMaxSpeed());
        if (!this.startDash && this.currentSpeed < this.minSpeed) {
            this.currentSpeed = this.minSpeed;
        }
        else if (this.startDash && this.currentSpeed >= 0.85 * baseSpeed(this.course)) {
            this.startDash = false;
            this.modifiers.accel.add(-24.0);
        }
        this.modifiers.oneFrameAccel = 0.0;
    }
    updateKakari() {
        if (this.temptationCount == 0 && this.pos >= this.kakariStart) {
            this.isKakari = true;
            this.temptationCount = 1;
            this.kakariTimer.t = -this.kakariDuration;
            this.onSkillActivate(this, 'kakari', Perspective.Self);
        }
        else if (this.isKakari && this.kakariTimer.t >= 0) {
            this.isKakari = false;
            this.onSkillDeactivate(this, 'kakari', Perspective.Self);
        }
    }
    updatePositionKeepNonNige() {
        if (this.pos >= this.posKeepEnd) {
            this.isPaceDown = false;
            this.posKeepSpeedCoef = 1.0;
            this.updatePositionKeep = noop;
        }
        else if (this.isPaceDown) {
            if (this.pacer.pos - this.pos > this.posKeepEffectExitDistance
                || this.pos - this.posKeepEffectStart > this.sectionLength
                || this.activeTargetSpeedSkills.length > 0
                || this.activeCurrentSpeedSkills.length > 0
                || this.isKakari) {
                this.isPaceDown = false;
                this.posKeepCooldown.t = -3.0;
                this.posKeepSpeedCoef = 1.0;
            }
        }
        else if (this.pacer.pos - this.pos < this.posKeepMinThreshold
            && this.activeTargetSpeedSkills.length == 0
            && this.activeCurrentSpeedSkills.length == 0
            && !this.isKakari
            && this.posKeepCooldown.t >= 0) {
            this.isPaceDown = true;
            this.posKeepEffectStart = this.pos;
            const min = this.posKeepMinThreshold;
            const max = this.phase == 1 ? min + 0.5 * (this.posKeepMaxThreshold - min) : this.posKeepMaxThreshold;
            this.posKeepEffectExitDistance = min + this.paceEffectRng.random() * (max - min);
            this.posKeepSpeedCoef = this.phase == 1 ? 0.945 : 0.915;
        }
    }
    updateLastSpurtState() {
        if (this.isLastSpurt || this.phase < 2)
            return;
        if (this.lastSpurtTransition == -1) {
            const v = this.hp.getLastSpurtPair(this, this.lastSpurtSpeed, this.baseTargetSpeed[2]);
            this.lastSpurtTransition = v[0];
            this.lastSpurtSpeed = v[1];
        }
        if (this.pos >= this.lastSpurtTransition) {
            this.isLastSpurt = true;
        }
    }
    /**
     * CMCOMPS: lane of this runner (in course widths from the inner rail). Without other runners
     * it only moves when a skill sets the target lane (Dodging Danger: to the outside); when that
     * ends it moves back to the inside. Formulas from umamusu.wiki (Game:Mechanics).
     */
    updateLane(dt) {
        const max = (this.course.laneMax || 12000) / 10000;
        const target = this.fixedLane ? Math.min(max, this.fixedLane.target) : this.laneReturn ? 0 : this.lane;
        const gap = target - this.lane;
        if (Math.abs(gap) < 1e-6) {
            this.laneSpeed = 0;
            this.laneMoved = false;
            if (!this.fixedLane)
                this.laneReturn = false;
            return;
        }
        const top = 0.02 * (0.3 + 0.001 * this.horse.power);
        this.laneSpeed = Math.min(top, this.laneSpeed + 0.02 * 1.5 * dt);
        let mod = 0;
        for (const s of this.activeLaneSkills)
            mod += s.modifier;
        const v = Math.max(0, Math.min(0.6, this.laneSpeed + mod)) * (gap > 0 ? 1 : 1 + this.lane);
        const step = Math.min(Math.abs(gap), v * dt);
        this.lane += gap > 0 ? step : -step;
        this.laneMoved = step > 0;
    }
    updateTargetSpeed() {
        if (this.hp.remainingHp() <= 0) {
            this.targetSpeed = this.minSpeed;
        }
        else if (this.isLastSpurt) {
            this.targetSpeed = this.lastSpurtSpeed;
        }
        else {
            this.targetSpeed = this.baseTargetSpeed[this.phase] * this.posKeepSpeedCoef;
            this.targetSpeed += this.sectionModifier[Math.floor(this.pos / this.sectionLength)];
        }
        this.targetSpeed += this.modifiers.targetSpeed.acc + this.modifiers.targetSpeed.err;
        // CMCOMPS: MoveLaneModifier = (0.0002 * Power)^0.5 while a lane move speed skill is active
        // and the runner moved sideways in the previous frame (or always, if assumed)
        if (this.activeLaneSkills.length > 0 && (this.laneMoved || this.assumeLaneMove)) {
            this.targetSpeed += Math.sqrt(0.0002 * this.horse.power);
        }
        if (this.isDownhillMode) {
            // GLOBAL BUNDLE: slopePer is negative on a downhill, so this adds 0.3 + |grade| / 10 m/s
            this.targetSpeed += 0.3 + -this.slopePer / 100000.0;
        }
        else if (this.hillIdx != -1 && this.slopePer > 0) {
            // recalculating this every frame is actually measurably faster than calculating the penalty for each slope ahead of time, somehow
            this.targetSpeed -= this.slopePer / 10000.0 * 200.0 / this.horse.power;
            this.targetSpeed = Math.max(this.targetSpeed, this.minSpeed);
        }
    }
    applyForces() {
        if (this.hp.remainingHp() <= 0) {
            this.accel = -1.2;
            return;
        }
        if (this.currentSpeed > this.targetSpeed) {
            this.accel = this.isPaceDown ? -0.5 : PhaseDeceleration[this.phase];
            return;
        }
        this.accel = this.baseAccel[+(this.slopePer > 0) * 3 + this.phase];
        this.accel += this.modifiers.accel.acc + this.modifiers.accel.err;
    }
    downhillCheck(roll) {
        if (this.slopePer < 0 && roll < this.horse.wisdom * 0.0004) {
            this.onSkillActivate(this, 'downhill', Perspective.Self);
            this.isDownhillMode = true;
        }
    }
    updateHills() {
        if (this.hillIdx == -1 && this.hillStart.length > 0 && this.pos >= this.hillStart[this.hillStart.length - 1]) {
            this.hillIdx = this.nHills - this.hillStart.length;
            this.slopePer = this.course.slopes[this.hillIdx].slope;
            this.downhillTimer.t = 0;
            this.downhillCheck(this.hillRng[this.hillIdx].random());
            this.hillStart.pop();
        }
        else if (this.hillIdx != -1 && this.hillEnd.length > 0 && this.pos > this.hillEnd[this.hillEnd.length - 1]) {
            this.hillIdx = -1;
            this.slopePer = 0;
            this.hillEnd.pop();
            if (this.isDownhillMode)
                this.onSkillDeactivate(this, 'downhill', Perspective.Self);
            this.isDownhillMode = false;
        }
        if (this.downhillTimer.t >= 1.0 && this.hillIdx != -1) {
            const roll = this.hillRng[this.hillIdx].random();
            if (this.isDownhillMode && roll > 0.8) {
                this.onSkillDeactivate(this, 'downhill', Perspective.Self);
                this.isDownhillMode = false;
            }
            else if (!this.isDownhillMode) {
                this.downhillCheck(roll);
            }
            this.downhillTimer.t = 0.0;
        }
    }
    updatePhase() {
        // NB. there is actually a phase 3 which starts at 5/6 distance, but for purposes of
        // strategy phase modifiers, activate_count_end_after, etc it is the same as phase 2
        // and it's easier to treat them together, so cap phase at 2.
        if (this.pos >= this.nextPhaseTransition && this.phase < 2) {
            ++this.phase;
            this.nextPhaseTransition = CourseData_1.CourseHelpers.phaseStart(this.course.distance, this.phase + 1);
        }
    }
    processSkillActivations() {
        for (let i = this.activeTargetSpeedSkills.length; --i >= 0;) {
            const s = this.activeTargetSpeedSkills[i];
            // GLOBAL BUNDLE: the spot-struggle boost also ends when the runner leaves section 8 (distance / 3)
            if (s.durationTimer.t >= 0 || (s.skillId == 'itidoriarasoi' && this.pos >= 8 * this.sectionLength)) {
                this.activeTargetSpeedSkills.splice(i, 1);
                this.modifiers.targetSpeed.add(-s.modifier);
                if (s.skillId == 'itidoriarasoi')
                    this.isItidoriarasoi = false;
                this.onSkillDeactivate(this, s.skillId, s.perspective);
            }
        }
        for (let i = this.activeCurrentSpeedSkills.length; --i >= 0;) {
            const s = this.activeCurrentSpeedSkills[i];
            if (s.durationTimer.t >= 0) {
                this.activeCurrentSpeedSkills.splice(i, 1);
                this.modifiers.currentSpeed.add(-s.modifier);
                if (s.naturalDeceleration) {
                    this.modifiers.oneFrameAccel += s.modifier;
                }
                this.onSkillDeactivate(this, s.skillId, s.perspective);
            }
        }
        for (let i = this.activeAccelSkills.length; --i >= 0;) {
            const s = this.activeAccelSkills[i];
            if (s.durationTimer.t >= 0) {
                this.activeAccelSkills.splice(i, 1);
                this.modifiers.accel.add(-s.modifier);
                this.onSkillDeactivate(this, s.skillId, s.perspective);
            }
        }
        for (let i = this.activeLaneSkills.length; --i >= 0;) {
            const s = this.activeLaneSkills[i];
            if (s.durationTimer.t >= 0) {
                this.activeLaneSkills.splice(i, 1);
                this.onSkillDeactivate(this, s.skillId, s.perspective);
            }
        }
        if (this.fixedLane && this.fixedLane.durationTimer.t >= 0) {
            const s = this.fixedLane;
            this.fixedLane = null;
            this.laneReturn = true;
            this.onSkillDeactivate(this, s.skillId, s.perspective);
        }
        this.activateCountThisFrame = 0;
        this.activateCountHealThisFrame = 0;
        for (let i = this.pendingSkills.length; --i >= 0;) {
            const s = this.pendingSkills[i];
            if (this.pos >= s.trigger.end || this.pendingRemoval.has(s.skillId + s.perspective)) { // NB. `Region`s are half-open [start,end) intervals. If pos == end we are out of the trigger.
                // skill failed to activate
                // FIXME removing from pendingSkills here means that 564 will never pick a skill that already passed its chance to activate
                // (and failed) before 564 procced, which is wrong
                this.pendingSkills.splice(i, 1);
                this.pendingRemoval.delete(s.skillId + s.perspective);
            }
            else if (this.pos >= s.trigger.start && s.extraCondition(this)) {
                this.activateSkill(s);
                this.pendingSkills.splice(i, 1);
            }
        }
        this.activateCountLastFrame = this.activateCountThisFrame;
        this.activateCountHealLastFrame = this.activateCountHealThisFrame;
    }
    activateSkill(s) {
        let applied = false;
        // sort so that the ExtendEvolvedDuration effect always activates after other effects, since it shouldn't extend the duration of other
        // effects on the same skill
        s.effects.sort((a, b) => +(a.type == 42) - +(b.type == 42)).forEach(ef => {
            // GLOBAL BUNDLE: effects aimed at other runners are skipped from this runner's perspective (random gold always applies)
            if (!isTarget(s.perspective, ef.target) && ef.type != SkillType.ActivateRandomGold)
                return;
            const scaledDuration = this.getScaledDuration(s.skillId, ef) * (this.course.distance / 1000) *
                (s.rarity == SkillRarity.Evolution ? this.modifiers.specialSkillDurationScaling : 1); // TODO should probably be awakened skills
            // and not just pinks
            const modifier = this.getScaledModifier(s.skillId, ef);
            switch (ef.type) {
                case SkillType.Noop:
                    break;
                case SkillType.SpeedUp:
                    this.horse.speed = Math.max(this.horse.speed + modifier, 1);
                    break;
                case SkillType.StaminaUp:
                    this.horse.stamina = Math.max(this.horse.stamina + modifier, 1);
                    this.horse.rawStamina = Math.max(this.horse.rawStamina + modifier, 1);
                    break;
                case SkillType.PowerUp:
                    this.horse.power = Math.max(this.horse.power + modifier, 1);
                    this.horse.rawPower = Math.max(this.horse.rawPower + modifier, 1);
                    break;
                case SkillType.GutsUp:
                    this.horse.guts = Math.max(this.horse.guts + modifier, 1);
                    break;
                case SkillType.WisdomUp:
                    this.horse.wisdom = Math.max(this.horse.wisdom + modifier, 1);
                    break;
                case SkillType.MultiplyStartDelay:
                    this.startDelay *= modifier;
                    break;
                case SkillType.ExtendKakari:
                    if (this.isKakari)
                        this.kakariTimer.t -= modifier;
                    break;
                case SkillType.SetStartDelay:
                    this.startDelay = modifier;
                    break;
                case SkillType.TargetSpeed:
                    this.modifiers.targetSpeed.add(modifier);
                    this.activeTargetSpeedSkills.push({ skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier });
                    break;
                case SkillType.LaneMoveSpeed:
                    this.activeLaneSkills.push({ skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier });
                    break;
                case SkillType.ChangeTargetLane:
                    // "move to the outermost lane" (Dodging Danger)
                    this.fixedLane = { skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier, target: 99 };
                    break;
                case SkillType.ModifyKakariChance:
                    this.modifiers.kakariChance += modifier / 100.0;
                    break;
                case SkillType.Accel:
                    this.modifiers.accel.add(modifier);
                    this.activeAccelSkills.push({ skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier });
                    break;
                case SkillType.CurrentSpeed:
                case SkillType.CurrentSpeedWithNaturalDeceleration:
                    this.modifiers.currentSpeed.add(modifier);
                    this.activeCurrentSpeedSkills.push({
                        skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier,
                        naturalDeceleration: ef.type == SkillType.CurrentSpeedWithNaturalDeceleration
                    });
                    break;
                case SkillType.Recovery:
                    if (s.perspective == Perspective.Self && modifier > 0) {
                        ++this.activateCountHeal;
                        ++this.activateCountHealThisFrame;
                    }
                    this.hp.recover(modifier);
                    if (this.phase >= 2 && !this.isLastSpurt) {
                        this.lastSpurtTransition = -1; // reset
                        this.updateLastSpurtState();
                    }
                    break;
                case SkillType.ActivateRandomGold:
                    this.doActivateRandomGold(s.skillId, modifier, s.perspective);
                    break;
                case SkillType.ExtendEvolvedDuration:
                    this.modifiers.specialSkillDurationScaling = modifier;
                    break;
            }
            applied = true;
        });
        // GLOBAL BUNDLE: only tagged (real) skills feed the activation counters and the used-skill set;
        // engine hooks such as asitame / itidoriarasoi carry no tags.
        if (s.perspective == Perspective.Self && s.tags.length > 0) {
            ++this.activateCount[this.phase];
            ++this.activateCountThisFrame;
            if (s.tags.some(t => t >= 600 && t < 700))
                ++this.activateCountTagGroup6;
            if (this.pos >= 0.5 * this.course.distance)
                ++this.activateCountLaterHalf;
            this.usedSkills.add(s.skillId);
        }
        if (s.skillId == 'itidoriarasoi')
            this.isItidoriarasoi = true;
        if (applied)
            this.onSkillActivate(this, s.skillId, s.perspective);
    }
    /** GLOBAL BUNDLE: game duration-scaling modes. */
    getScaledDuration(skillId, ef) {
        const base = ef.baseDuration;
        switch (ef.durationScaling) {
            case 1:
                return base;
            case 2:
                return base * (0.8 + this.skillRngs.get(skillId).uniform(51) / 62.5);
            case 3: {
                const hp = this.hp.remainingHp();
                let n;
                if (hp < 2000)
                    n = 1;
                else if (hp < 2400)
                    n = 1.5;
                else if (hp < 2600)
                    n = 2;
                else if (hp < 2800)
                    n = 2.2;
                else if (hp < 3000)
                    n = 2.5;
                else if (hp < 3200)
                    n = 3;
                else if (hp < 3500)
                    n = 3.5;
                else
                    n = 4;
                return base * n;
            }
            case 4:
                return base + this.skillRngs.get(skillId).uniform(4);
            case 5:
                return base * Math.ceil((1 + this.skillRngs.get(skillId).uniform(8)) / 2);
            case 7: {
                const hp = this.hp.remainingHp();
                let n;
                if (hp < 1500)
                    n = 1;
                else if (hp < 1800)
                    n = 1.5;
                else if (hp < 2000)
                    n = 2;
                else if (hp < 2100)
                    n = 2.5;
                else
                    n = 3;
                return base * n;
            }
            case exports.FUNC_SCALING:
                return ef.durationScalingFunc(this, base, this.skillRngs.get(skillId));
            default:
                (0, assert_1.assert)(false, 'unknown duration scaling ' + ef.durationScaling);
                return base;
        }
    }
    /** GLOBAL BUNDLE: game modifier-scaling modes. */
    getScaledModifier(skillId, ef) {
        const base = ef.modifier;
        switch (ef.modifierScaling) {
            case 1:
                return base;
            case 2:
            case 3:
            case 4:
            case 5:
            case 6:
            case 7:
                return base * 1.2;
            case 8:
            case 9: {
                const roll = this.skillRngs.get(skillId).uniform(10);
                const n = roll < 6 ? 0 : roll < 9 ? 0.02 : 0.04;
                return base * n;
            }
            case 10:
                return base * 1.2;
            case 11:
                return base;
            case 12:
                return base * 1.2;
            case 13:
                return base;
            case 14: {
                const count = this.activateCountTagGroup6;
                const n = count < 3 ? 0 : count < 5 ? 1 : count < 6 ? 2 : 3;
                return base * n;
            }
            case 19:
                return base + 0.1 * this.skillRngs.get(skillId).uniform(2);
            case 20:
            case 21:
            case 22:
            case 23:
            case 24:
                return base;
            case 25:
                return base * [1, 1.4, 1.8][this.skillRngs.get(skillId).uniform(3)];
            case 26:
            case 28:
            case 32:
                return base * 1.2;
            case 34:
                return base;
            case exports.FUNC_SCALING:
                return ef.modifierScalingFunc(this, base, this.skillRngs.get(skillId));
            default:
                (0, assert_1.assert)(false, 'unknown modifier scaling ' + ef.modifierScaling);
                return base;
        }
    }
    doActivateRandomGold(skillId, ngolds, perspective) {
        const goldIndices = this.pendingSkills.reduce((acc, skill, i) => {
            if (skill.perspective == perspective && (skill.rarity == SkillRarity.Gold || skill.rarity == SkillRarity.Evolution) && skill.effects.every(ef => ef.type > SkillType.WisdomUp))
                acc.push(i);
            return acc;
        }, []);
        goldIndices.sort((a, b) => this.pendingSkills[a].skillId.localeCompare(this.pendingSkills[b].skillId));
        for (let i = goldIndices.length; --i >= 0;) {
            const j = this.skillRngs.get(skillId).uniform(i + 1);
            [goldIndices[i], goldIndices[j]] = [goldIndices[j], goldIndices[i]];
        }
        for (let i = 0; i < Math.min(ngolds, goldIndices.length); ++i) {
            const s = this.pendingSkills[goldIndices[i]];
            this.activateSkill(s);
            // important: we can't actually remove this from pendingSkills directly, since this function runs inside the loop in
            // processSkillActivations. modifying the pendingSkills array here would mess up that loop. this function used to modify
            // the trigger on the skill itself to ensure it was before this.pos and force it to be cleaned up, but mutating the skill
            // is error-prone and undesirable since it means the same PendingSkill instance can't be used with multiple RaceSolvers.
            // instead, flag the skill later to be removed in processSkillActivations (either later in the loop that called us, or
            // the next time processSkillActivations is called).
            this.pendingRemoval.add(s.skillId + s.perspective);
        }
    }
    // deactivate any skills that haven't finished their durations yet (intended to be called at the end of a simulation, when a skill
    // might have activated towards the end of the race and the race finished before the skill's duration)
    cleanup() {
        const callDeactivateHook = (s) => { this.onSkillDeactivate(this, s.skillId, s.perspective); };
        this.activeTargetSpeedSkills.forEach(callDeactivateHook);
        this.activeCurrentSpeedSkills.forEach(callDeactivateHook);
        this.activeAccelSkills.forEach(callDeactivateHook);
        this.activeLaneSkills.forEach(callDeactivateHook);
        if (this.fixedLane)
            callDeactivateHook(this.fixedLane);
        if (this.isDownhillMode)
            this.onSkillDeactivate(this, 'downhill', Perspective.Self);
    }
}
exports.RaceSolver = RaceSolver;

},
"vendor/RaceSolverBuilder": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RaceSolverBuilder = exports.conditionsWithActivateCountsAsRandom = exports.isTarget = exports.Perspective = exports.SkillTarget = exports.StaminaSyoubu = exports.Asitame = void 0;
exports.parseStrategy = parseStrategy;
exports.parseAptitude = parseAptitude;
exports.parseGroundCondition = parseGroundCondition;
exports.parseWeather = parseWeather;
exports.parseSeason = parseSeason;
exports.parseTime = parseTime;
exports.parseGrade = parseGrade;
exports.buildBaseStats = buildBaseStats;
exports.buildAdjustedStats = buildAdjustedStats;
exports.uniqueLevelModifier = uniqueLevelModifier;
exports.buildSkillData = buildSkillData;
const HorseTypes_1 = require("./HorseTypes");
const CourseData_1 = require("./CourseData");
const Region_1 = require("./Region");
const Random_1 = require("./Random");
const ActivationConditions_1 = require("./ActivationConditions");
const ActivationSamplePolicy_1 = require("./ActivationSamplePolicy");
const ConditionParser_1 = require("./ConditionParser");
const RaceSolver_1 = require("./RaceSolver");
const RaceParameters_1 = require("./RaceParameters");
const HpPolicy_1 = require("./HpPolicy");
const data_1 = require("./data");
const GroundSpeedModifier = Object.freeze([
    null, // ground types started at 1
    [0, 0, 0, 0, -50],
    [0, 0, 0, 0, -50]
].map(o => Object.freeze(o)));
const GroundPowerModifier = Object.freeze([
    null,
    [0, 0, -50, -50, -50],
    [0, -100, -50, -100, -100]
].map(o => Object.freeze(o)));
const StrategyProficiencyModifier = Object.freeze([1.1, 1.0, 0.85, 0.75, 0.6, 0.4, 0.2, 0.1]);
var Asitame;
(function (Asitame) {
    Asitame.StrategyDistanceCoefficient = Object.freeze([
        [], // distances are 1-indexed (as are strategies, hence the 0 in the first column for every row)
        [0, 1.0, 0.7, 0.75, 0.7, 1.0], // short (nige, senkou, sasi, oikomi, oonige)
        [0, 1.0, 0.8, 0.7, 0.75, 1.0], // mile
        [0, 1.0, 0.9, 0.875, 0.86, 1.0], // medium
        [0, 1.0, 0.9, 1.0, 0.9, 1.0] // long
    ]);
    Asitame.BaseModifier = 0.00875;
    function calcApproximateModifier(power, strategy, distance) {
        return Asitame.BaseModifier * Math.sqrt(power - 1200) * Asitame.StrategyDistanceCoefficient[distance][strategy];
    }
    Asitame.calcApproximateModifier = calcApproximateModifier;
})(Asitame || (exports.Asitame = Asitame = {}));
var StaminaSyoubu;
(function (StaminaSyoubu) {
    function distanceFactor(distance) {
        if (distance < 2101)
            return 0.0;
        else if (distance < 2201)
            return 0.5;
        else if (distance < 2401)
            return 1.0;
        else if (distance < 2601)
            return 1.2;
        else
            return 1.5;
    }
    StaminaSyoubu.distanceFactor = distanceFactor;
    function calcApproximateModifier(stamina, distance) {
        const randomFactor = 1.0; // TODO implement random factor scaling based on power (unclear how this works currently)
        return Math.sqrt(stamina - 1200) * 0.0085 * distanceFactor(distance) * randomFactor;
    }
    StaminaSyoubu.calcApproximateModifier = calcApproximateModifier;
})(StaminaSyoubu || (exports.StaminaSyoubu = StaminaSyoubu = {}));
function parseStrategy(s) {
    if (typeof s != 'string') {
        return s;
    }
    switch (s.toUpperCase()) {
        case 'NIGE': return HorseTypes_1.Strategy.Nige;
        case 'SENKOU': return HorseTypes_1.Strategy.Senkou;
        case 'SASI':
        case 'SASHI': return HorseTypes_1.Strategy.Sasi;
        case 'OIKOMI': return HorseTypes_1.Strategy.Oikomi;
        case 'OONIGE': return HorseTypes_1.Strategy.Oonige;
        default: throw new Error('Invalid running strategy.');
    }
}
function parseAptitude(a, type) {
    if (typeof a != 'string') {
        return a;
    }
    switch (a.toUpperCase()) {
        case 'S': return HorseTypes_1.Aptitude.S;
        case 'A': return HorseTypes_1.Aptitude.A;
        case 'B': return HorseTypes_1.Aptitude.B;
        case 'C': return HorseTypes_1.Aptitude.C;
        case 'D': return HorseTypes_1.Aptitude.D;
        case 'E': return HorseTypes_1.Aptitude.E;
        case 'F': return HorseTypes_1.Aptitude.F;
        case 'G': return HorseTypes_1.Aptitude.G;
        default: throw new Error('Invalid ' + type + ' aptitude.');
    }
}
function parseGroundCondition(g) {
    if (typeof g != 'string') {
        return g;
    }
    switch (g.toUpperCase()) {
        case 'GOOD': return RaceParameters_1.GroundCondition.Good;
        case 'YIELDING': return RaceParameters_1.GroundCondition.Yielding;
        case 'SOFT': return RaceParameters_1.GroundCondition.Soft;
        case 'HEAVY': return RaceParameters_1.GroundCondition.Heavy;
        default: throw new Error('Invalid ground condition.');
    }
}
function parseWeather(w) {
    if (typeof w != 'string') {
        return w;
    }
    switch (w.toUpperCase()) {
        case 'SUNNY': return RaceParameters_1.Weather.Sunny;
        case 'CLOUDY': return RaceParameters_1.Weather.Cloudy;
        case 'RAINY': return RaceParameters_1.Weather.Rainy;
        case 'SNOWY': return RaceParameters_1.Weather.Snowy;
        default: throw new Error('Invalid weather.');
    }
}
function parseSeason(s) {
    if (typeof s != 'string') {
        return s;
    }
    switch (s.toUpperCase()) {
        case 'SPRING': return RaceParameters_1.Season.Spring;
        case 'SUMMER': return RaceParameters_1.Season.Summer;
        case 'AUTUMN': return RaceParameters_1.Season.Autumn;
        case 'WINTER': return RaceParameters_1.Season.Winter;
        case 'SAKURA': return RaceParameters_1.Season.Sakura;
        default: throw new Error('Invalid season.');
    }
}
function parseTime(t) {
    if (typeof t != 'string') {
        return t;
    }
    switch (t.toUpperCase()) {
        case 'NONE':
        case 'NOTIME': return RaceParameters_1.Time.NoTime;
        case 'MORNING': return RaceParameters_1.Time.Morning;
        case 'MIDDAY': return RaceParameters_1.Time.Midday;
        case 'EVENING': return RaceParameters_1.Time.Evening;
        case 'NIGHT': return RaceParameters_1.Time.Night;
        default: throw new Error('Invalid race time.');
    }
}
function parseGrade(g) {
    if (typeof g != 'string') {
        return g;
    }
    switch (g.toUpperCase()) {
        case 'G1': return RaceParameters_1.Grade.G1;
        case 'G2': return RaceParameters_1.Grade.G2;
        case 'G3': return RaceParameters_1.Grade.G3;
        case 'OP': return RaceParameters_1.Grade.OP;
        case 'PRE-OP':
        case 'PREOP': return RaceParameters_1.Grade.PreOP;
        case 'MAIDEN': return RaceParameters_1.Grade.Maiden;
        case 'DEBUT': return RaceParameters_1.Grade.Debut;
        case 'DAILY': return RaceParameters_1.Grade.Daily;
        default: throw new Error('Invalid race grade.');
    }
}
function adjustOvercap(stat) {
    return stat > 1200 ? 1200 + Math.floor((stat - 1200) / 2) : stat;
}
function buildBaseStats(horseDesc, mood) {
    // GLOBAL BUNDLE: the runner's own mood wins over the race-wide one
    const effectiveMood = horseDesc.mood != null ? horseDesc.mood : mood;
    const motivCoef = 1 + 0.02 * effectiveMood;
    return Object.freeze({
        speed: adjustOvercap(horseDesc.speed) * motivCoef,
        stamina: adjustOvercap(horseDesc.stamina) * motivCoef,
        power: adjustOvercap(horseDesc.power) * motivCoef,
        guts: adjustOvercap(horseDesc.guts) * motivCoef,
        wisdom: adjustOvercap(horseDesc.wisdom) * motivCoef,
        strategy: parseStrategy(horseDesc.strategy),
        distanceAptitude: parseAptitude(horseDesc.distanceAptitude, 'distance'),
        surfaceAptitude: parseAptitude(horseDesc.surfaceAptitude, 'surface'),
        strategyAptitude: parseAptitude(horseDesc.strategyAptitude, 'strategy'),
        rawStamina: horseDesc.stamina * motivCoef,
        rawPower: horseDesc.power * motivCoef,
        mood: effectiveMood,
        popularity: horseDesc.popularity != null ? horseDesc.popularity : 1
    });
}
function buildAdjustedStats(baseStats, course, ground) {
    const raceCourseModifier = CourseData_1.CourseHelpers.courseSpeedModifier(course, baseStats);
    return Object.freeze({
        speed: Math.max(baseStats.speed * raceCourseModifier + GroundSpeedModifier[course.surface][ground], 1),
        stamina: baseStats.stamina,
        power: Math.max(baseStats.power + GroundPowerModifier[course.surface][ground], 1),
        guts: baseStats.guts,
        wisdom: baseStats.wisdom * StrategyProficiencyModifier[baseStats.strategyAptitude],
        strategy: baseStats.strategy,
        distanceAptitude: baseStats.distanceAptitude,
        surfaceAptitude: baseStats.surfaceAptitude,
        strategyAptitude: baseStats.strategyAptitude,
        rawStamina: baseStats.rawStamina,
        rawPower: Math.max(baseStats.rawPower + GroundPowerModifier[course.surface][ground], 1),
        mood: baseStats.mood,
        popularity: baseStats.popularity
    });
}
var RaceSolver_2 = require("./RaceSolver");
Object.defineProperty(exports, "SkillTarget", { enumerable: true, get: function () { return RaceSolver_2.SkillTarget; } });
Object.defineProperty(exports, "Perspective", { enumerable: true, get: function () { return RaceSolver_2.Perspective; } });
Object.defineProperty(exports, "isTarget", { enumerable: true, get: function () { return RaceSolver_2.isTarget; } });
/**
 * GLOBAL BUNDLE: unique skill level (1-10, from the character's talent/limit-break
 * level) scales the effect value. Stats and speed/accel have their own tables,
 * everything else grows 2 % per level.
 */
const UniqueLevelStatScaling = Object.freeze([1, 1.01, 1.02, 1.03, 1.04, 1.05, 1.06, 1.07, 1.08, 1.1]);
const UniqueLevelScaling = Object.freeze({
    1: UniqueLevelStatScaling,
    2: UniqueLevelStatScaling,
    3: UniqueLevelStatScaling,
    4: UniqueLevelStatScaling,
    5: UniqueLevelStatScaling,
    27: Object.freeze([1, 1.01, 1.04, 1.07, 1.1, 1.13, 1.16, 1.19, 1.22, 1.25]),
    31: Object.freeze([1, 1.02, 1.04, 1.06, 1.08, 1.1, 1.125, 1.15, 1.175, 1.2])
});
function uniqueLevelModifier(effectType, level) {
    return UniqueLevelScaling.hasOwnProperty(effectType) ? UniqueLevelScaling[effectType][level - 1] : 1 + (level - 1) * 0.02;
}
function buildSkillEffects(skill, _perspective, uniqueLv) {
    // GLOBAL BUNDLE: every effect is kept (unsupported types become Noop); the perspective /
    // target filter is applied when the skill activates, see RaceSolver.activateSkill.
    return skill.effects.map(ef => ({
        type: RaceSolver_1.SkillType.hasOwnProperty(ef.type) ? ef.type : RaceSolver_1.SkillType.Noop,
        target: ef.target,
        baseDuration: skill.baseDuration / 10000,
        durationScaling: skill.durationScaling,
        modifier: ef.modifier / 10000 * uniqueLevelModifier(ef.type, uniqueLv),
        modifierScaling: ef.scaling
    }));
}
function buildSkillData(horse, otherHorse, raceParams, course, wholeCourse, parser, skillId, perspective, uniqueLv = 1, ignoreNullEffects = false) {
    if (!(skillId in data_1.skills)) {
        throw new Error('bad skill ID ' + skillId);
    }
    // GLOBAL BUNDLE: a skill added from the Other perspective is evaluated against the other runner
    const conditionHorse = perspective == RaceSolver_1.Perspective.Other ? otherHorse : horse;
    const extra = Object.assign({ skillId, otherHorse: perspective == RaceSolver_1.Perspective.Other ? horse : otherHorse }, raceParams);
    const alternatives = data_1.skills[skillId].alternatives;
    const triggers = [];
    for (let i = 0; i < alternatives.length; ++i) {
        const skill = alternatives[i];
        let full = new Region_1.RegionList();
        wholeCourse.forEach(r => full.push(r));
        if (skill.precondition) {
            const pre = parser.parse(parser.tokenize(skill.precondition));
            const preRegions = pre.apply(wholeCourse, course, conditionHorse, extra)[0];
            if (preRegions.length == 0) {
                continue;
            }
            else {
                const bounds = new Region_1.Region(preRegions[0].start, wholeCourse[wholeCourse.length - 1].end);
                full = full.rmap(r => r.intersect(bounds));
            }
        }
        const op = parser.parse(parser.tokenize(skill.condition));
        const [regions, extraCondition] = op.apply(full, course, conditionHorse, extra);
        if (regions.length == 0) {
            continue;
        }
        if (triggers.length > 0 && !/is_activate_other_skill_detail|is_used_skill_id/.test(skill.condition)) {
            // i don't like this at all. the problem is some skills with two triggers (for example all the is_activate_other_skill_detail ones)
            // need to place two triggers so the second effect can activate, however, some other skills with two triggers only ever activate one
            // even if they have non-mutually-exclusive conditions (for example Jungle Pocket unique). i am not currently sure what distinguishes
            // them in the game implementation. it's pretty inconsistent about whether double-trigger skills force the conditions to be mutually
            // exclusive or not even if it only wants one of them to activate; for example Daitaku Helios unique ensures the distance conditions
            // are mutually exclusive for both triggers but Jungle Pocket doesn't. for the time being we're only going to place the first trigger
            // unless the second one is explicitly is_activate_other_skill_detail or is_used_skill_id (need this for NY Ace).
            // !!! FIXME this is actually bugged for NY Ace unique since she'll get both effects if she uses oonige.
            continue;
        }
        const effects = buildSkillEffects(skill, perspective, uniqueLv);
        if (effects.length > 0 || ignoreNullEffects) {
            const rarity = data_1.skills[skillId].rarity;
            triggers.push({
                skillId: skillId,
                perspective: perspective,
                // for some reason 1*/2* uniques, 1*/2* upgraded to 3*, and naturally 3* uniques all have different rarity (3, 4, 5 respectively)
                rarity: rarity >= 3 && rarity <= 5 ? 3 : rarity,
                wisdomCheck: data_1.skills[skillId].wisdomCheck,
                samplePolicy: op.samplePolicy,
                regions: regions,
                extraCondition: extraCondition,
                effects: effects,
                tags: data_1.skills[skillId].tags,
                alternative: i
            });
        }
    }
    if (triggers.length > 0)
        return triggers;
    // if we get here, it means that no alternatives have their conditions satisfied for this course/horse.
    // however, for purposes of summer goldship unique (Adventure of 564), we still have to add something, since
    // that could still cause them to activate. so just add the first alternative at a location after the course
    // is over with a constantly false dynamic condition so that it never activates normally.
    const effects = buildSkillEffects(alternatives[0], perspective, uniqueLv);
    if (effects.length == 0 && !ignoreNullEffects) {
        return [];
    }
    else {
        const rarity = data_1.skills[skillId].rarity;
        const afterEnd = new Region_1.RegionList();
        afterEnd.push(new Region_1.Region(9999, 9999));
        return [{
                skillId: skillId,
                perspective: perspective,
                rarity: rarity >= 3 && rarity <= 5 ? 3 : rarity,
                wisdomCheck: data_1.skills[skillId].wisdomCheck,
                samplePolicy: ActivationSamplePolicy_1.ImmediatePolicy,
                regions: afterEnd,
                extraCondition: (_) => false,
                effects: effects,
                tags: data_1.skills[skillId].tags,
                alternative: 0
            }];
    }
}
exports.conditionsWithActivateCountsAsRandom = Object.freeze(Object.assign({}, ActivationConditions_1.Conditions, {
    activate_count_all: (0, ActivationConditions_1.random)({
        filterGte(regions, n, course, _1, extra) {
            // hard-code TM Opera O (NY) unique and Neo Universe unique to pretend they're immediate while allowing randomness for other skills
            // (conveniently the only two with n == 7)
            // ideally find a better solution
            if (n == 7) {
                const rl = new Region_1.RegionList();
                // note that RandomPolicy won't sample within 10m from the end so this has to be +11
                regions.forEach(r => rl.push(new Region_1.Region(r.start, r.start + 11)));
                return rl;
            }
            // somewhat arbitrarily decide you activate about 23 skills per race and then use a region n / 23 ± 20%
            const bounds = new Region_1.Region(Math.min(n / 23.0 - 0.2, 0.6) * course.distance, Math.min(n / 23.0 + 0.2, 1.0) * course.distance);
            return regions.rmap(r => r.intersect(bounds));
        },
        filterLte(regions, n, course, _1, extra) {
            return new Region_1.RegionList(); // tentatively, we're not really interested in the <= branch of these conditions
        }
    }),
    activate_count_end_after: (0, ActivationConditions_1.random)({
        filterGte(regions, _0, course, _1, extra) {
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2), CourseData_1.CourseHelpers.phaseEnd(course.distance, 3));
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    activate_count_heal: ActivationConditions_1.noopRandom,
    activate_count_later_half: (0, ActivationConditions_1.random)({
        filterGte(regions, _0, course, _1, extra) {
            const bounds = new Region_1.Region(course.distance / 2, course.distance);
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    activate_count_middle: (0, ActivationConditions_1.random)({
        filterGte(regions, n, course, _1, extra) {
            const start = CourseData_1.CourseHelpers.phaseStart(course.distance, 1), end = CourseData_1.CourseHelpers.phaseEnd(course.distance, 1);
            const bounds = new Region_1.Region(start, start + n / 10 * (end - start));
            return regions.rmap(r => r.intersect(bounds));
        }
    }),
    activate_count_start: (0, ActivationConditions_1.immediate)({
        filterGte(regions, _0, course, _1, extra) {
            const bounds = new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 0), CourseData_1.CourseHelpers.phaseEnd(course.distance, 0));
            return regions.rmap(r => r.intersect(bounds));
        }
    })
}));
const defaultParser = (0, ConditionParser_1.getParser)();
const acrParser = (0, ConditionParser_1.getParser)(exports.conditionsWithActivateCountsAsRandom);
/** Skill tags for the synthetic pacer's opening-leg accel skills, when the table knows them. */
function tagsOf(skillId) {
    return data_1.skills[skillId] ? data_1.skills[skillId].tags : [];
}
class RaceSolverBuilder {
    constructor(nsamples) {
        this.nsamples = nsamples;
        /** GLOBAL BUNDLE: `uniqueLv` (1-10) scales the effect values of a unique skill. */
        /** CMCOMPS: count lane move speed skills as if the runner were always moving sideways. */
        this._assumeLane = false;
        this._course = null;
        this._raceParams = {
            mood: 2,
            groundCondition: RaceParameters_1.GroundCondition.Good,
            weather: RaceParameters_1.Weather.Sunny,
            season: RaceParameters_1.Season.Spring,
            time: RaceParameters_1.Time.Midday,
            grade: RaceParameters_1.Grade.G1,
            popularity: 1
        };
        this._horse = null;
        this._otherHorse = null;
        this._pacer = null;
        this._pacerSkills = [];
        this._rng = new Random_1.Rule30CARng(Math.floor(Math.random() * (-1 >>> 0)) >>> 0);
        this._parser = defaultParser;
        this._skills = [];
        this._wisdomSeeds = new Map();
        this._useWisdomChecks = false;
        this._hpPolicyFactory = (course, params, rng) => new HpPolicy_1.GameHpPolicy(course, params.groundCondition, rng);
        this._samplePolicyOverride = [null, new Map(), new Map(), new Map()]; // Perspectives start at 1
        this._extraSkillHooks = [];
        this._onSkillActivate = null;
        this._onSkillDeactivate = null;
    }
    seed(lo, hi = 0) {
        this._rng = new Random_1.Rule30CARng(lo, hi);
        return this;
    }
    course(course) {
        if (typeof course == 'number') {
            this._course = CourseData_1.CourseHelpers.getCourse(course);
        }
        else {
            this._course = course;
        }
        return this;
    }
    mood(mood) {
        this._raceParams.mood = mood;
        return this;
    }
    ground(ground) {
        this._raceParams.groundCondition = parseGroundCondition(ground);
        return this;
    }
    weather(weather) {
        this._raceParams.weather = parseWeather(weather);
        return this;
    }
    season(season) {
        this._raceParams.season = parseSeason(season);
        return this;
    }
    time(time) {
        this._raceParams.time = parseTime(time);
        return this;
    }
    grade(grade) {
        this._raceParams.grade = parseGrade(grade);
        return this;
    }
    popularity(popularity) {
        this._raceParams.popularity = popularity;
        return this;
    }
    order(start, end) {
        this._raceParams.orderRange = [start, end];
        return this;
    }
    numUmas(n) {
        this._raceParams.numUmas = n;
        return this;
    }
    horse(horse) {
        this._horse = horse;
        return this;
    }
    /** GLOBAL BUNDLE: the runner debuff skills are evaluated against (defaults to ourselves). */
    otherHorse(horse) {
        this._otherHorse = horse;
        return this;
    }
    pacer(horse) {
        this._pacer = horse;
        return this;
    }
    _isNige() {
        if (typeof this._horse.strategy == 'string') {
            return this._horse.strategy.toUpperCase() == 'NIGE' || this._horse.strategy.toUpperCase() == 'OONIGE';
        }
        else {
            return this._horse.strategy == HorseTypes_1.Strategy.Nige || this._horse.strategy == HorseTypes_1.Strategy.Oonige;
        }
    }
    useDefaultPacer(openingLegAccel = true) {
        if (this._isNige()) {
            return this;
        }
        this._pacer = Object.assign({}, this._horse, { strategy: 'Nige' });
        if (openingLegAccel) {
            // top is jiga and bottom is white sente
            // arguably it's more realistic to include these, but also a lot of the time they prevent the exact pace down effects
            // that we're trying to investigate
            this._pacerSkills = [{
                    skillId: '201601',
                    perspective: RaceSolver_1.Perspective.Self,
                    rarity: RaceSolver_1.SkillRarity.White,
                    trigger: new Region_1.Region(0, 100),
                    extraCondition: (_) => true,
                    effects: [{ type: RaceSolver_1.SkillType.Accel, target: RaceSolver_1.SkillTarget.Self, baseDuration: 3.0, durationScaling: 1, modifier: 0.2, modifierScaling: 1 }],
                    tags: tagsOf('201601')
                }, {
                    skillId: '200532',
                    perspective: RaceSolver_1.Perspective.Self,
                    rarity: RaceSolver_1.SkillRarity.White,
                    trigger: new Region_1.Region(0, 100),
                    extraCondition: (_) => true,
                    effects: [{ type: RaceSolver_1.SkillType.Accel, target: RaceSolver_1.SkillTarget.Self, baseDuration: 1.2, durationScaling: 1, modifier: 0.2, modifierScaling: 1 }],
                    tags: tagsOf('200532')
                }];
        }
        return this;
    }
    hpPolicyFactory(fn) {
        this._hpPolicyFactory = fn;
        return this;
    }
    withActivateCountsAsRandom() {
        this._parser = acrParser;
        return this;
    }
    /** LOCAL: install a condition parser built from a custom condition table (see src/engine/requirements.ts). */
    withParser(parser) {
        this._parser = parser;
        return this;
    }
    /**
     * GLOBAL BUNDLE: spot struggle (位置取り争い). Front runners fight for the lead early:
     * a target-speed boost of (500 * guts)^0.6 * 1e-4 m/s for sqrt(700 * guts) * 0.012 s,
     * starting somewhere between 150 m and a quarter of the course, ending at the latest
     * when section 8 is over, at a heavy HP cost (see GameHpPolicy.competeTopModifier).
     */
    withItidoriarasoi() {
        const strategy = parseStrategy(this._horse.strategy);
        if (strategy == HorseTypes_1.Strategy.Nige || strategy == HorseTypes_1.Strategy.Oonige) {
            this._extraSkillHooks.push((skilldata, _horse, course) => {
                const window = new Region_1.RegionList();
                window.push(new Region_1.Region(150, course.distance / 4));
                skilldata.push({
                    skillId: 'itidoriarasoi',
                    perspective: RaceSolver_1.Perspective.Self,
                    rarity: RaceSolver_1.SkillRarity.White,
                    wisdomCheck: false,
                    regions: window,
                    samplePolicy: ActivationSamplePolicy_1.RandomPolicy,
                    extraCondition: (_) => true,
                    effects: [{
                            type: RaceSolver_1.SkillType.TargetSpeed,
                            target: RaceSolver_1.SkillTarget.Self,
                            baseDuration: 0,
                            durationScaling: RaceSolver_1.FUNC_SCALING,
                            durationScalingFunc: (s) => Math.sqrt(700 * s.horse.guts) * 0.012,
                            modifier: 0,
                            modifierScaling: RaceSolver_1.FUNC_SCALING,
                            modifierScalingFunc: (s) => Math.pow(500 * s.horse.guts, 0.6) * 0.0001
                        }],
                    tags: []
                });
            });
        }
        return this;
    }
    /**
     * Fully Charged (脚溜め / asitame): with displayed Power above 1200 the runner gets an
     * extra 3 s of acceleration when the final leg begins.
     * GLOBAL BUNDLE: the Power check uses the live raw (non-overcapped) power, so green
     * skills that raise Power count.
     */
    withAsiwotameru() {
        this._extraSkillHooks.push((skilldata, _horse, course) => {
            const spurtStart = new Region_1.RegionList();
            spurtStart.push(new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2), course.distance));
            skilldata.push({
                skillId: 'asitame',
                perspective: RaceSolver_1.Perspective.Self,
                rarity: RaceSolver_1.SkillRarity.White,
                wisdomCheck: false,
                regions: spurtStart,
                samplePolicy: ActivationSamplePolicy_1.ImmediatePolicy,
                extraCondition: (s) => s.horse.rawPower > 1200,
                effects: [{
                        type: RaceSolver_1.SkillType.Accel,
                        target: RaceSolver_1.SkillTarget.Self,
                        baseDuration: 3.0 / (course.distance / 1000.0),
                        durationScaling: 1,
                        modifier: 0,
                        modifierScaling: RaceSolver_1.FUNC_SCALING,
                        modifierScalingFunc: (s) => Asitame.calcApproximateModifier(s.horse.rawPower, s.horse.strategy, s.course.distanceType)
                    }],
                tags: []
            });
        });
        return this;
    }
    /** Stamina contest (持久力勝負). Not live on the Global server; kept for parity with upstream. */
    withStaminaSyoubu() {
        this._extraSkillHooks.push((skilldata, _horse, course) => {
            const spurtStart = new Region_1.RegionList();
            spurtStart.push(new Region_1.Region(CourseData_1.CourseHelpers.phaseStart(course.distance, 2), course.distance));
            skilldata.push({
                skillId: 'staminasyoubu',
                perspective: RaceSolver_1.Perspective.Self,
                rarity: RaceSolver_1.SkillRarity.White,
                wisdomCheck: false,
                regions: spurtStart,
                samplePolicy: ActivationSamplePolicy_1.ImmediatePolicy,
                // TODO do current speed skills count toward reaching max speed or not?
                extraCondition: (s) => s.horse.rawStamina > 1200 && s.currentSpeed >= s.lastSpurtSpeed,
                effects: [{
                        type: RaceSolver_1.SkillType.TargetSpeed,
                        target: RaceSolver_1.SkillTarget.Self,
                        baseDuration: 9999.0,
                        durationScaling: 1,
                        modifier: 0,
                        modifierScaling: RaceSolver_1.FUNC_SCALING,
                        modifierScalingFunc: (s) => StaminaSyoubu.calcApproximateModifier(s.horse.rawStamina, s.course.distance)
                    }],
                tags: []
            });
        });
        return this;
    }
    /**
     * App addition: registers a skill that is not in the data table (reference
     * skills for the acceleration analysis). The factory runs once per build().
     */
    addSyntheticSkill(make) {
        this._extraSkillHooks.push((skilldata, horse, course) => { skilldata.push(make(horse, course)); });
        return this;
    }
    withWisdomChecks(seeds) {
        this._useWisdomChecks = true;
        seeds.forEach((seed, id) => this._wisdomSeeds.set(id, seed));
        return this;
    }
    assumeLaneMove(on) {
        this._assumeLane = on;
        return this;
    }
    addSkill(skillId, perspective = RaceSolver_1.Perspective.Self, uniqueLv = 1, samplePolicy) {
        this._skills.push({ id: skillId, p: perspective, lv: uniqueLv });
        if (samplePolicy != null) {
            this._samplePolicyOverride[perspective].set(skillId, samplePolicy);
        }
        return this;
    }
    onSkillActivate(cb) {
        this._onSkillActivate = cb;
        return this;
    }
    onSkillDeactivate(cb) {
        this._onSkillDeactivate = cb;
        return this;
    }
    fork() {
        const clone = new RaceSolverBuilder(this.nsamples);
        clone._course = this._course;
        clone._raceParams = Object.assign({}, this._raceParams);
        clone._horse = this._horse;
        clone._otherHorse = this._otherHorse;
        clone._pacer = this._pacer;
        clone._pacerSkills = this._pacerSkills.slice(); // sharing the skill objects is fine but see the note below
        clone._rng = new Random_1.Rule30CARng(this._rng.lo, this._rng.hi);
        clone._parser = this._parser;
        clone._skills = this._skills.slice();
        clone._useWisdomChecks = this._useWisdomChecks;
        clone._wisdomSeeds = new Map(this._wisdomSeeds.entries());
        clone._hpPolicyFactory = this._hpPolicyFactory;
        clone._samplePolicyOverride = this._samplePolicyOverride.map(m => m == null ? null : new Map(m.entries()));
        clone._onSkillActivate = this._onSkillActivate;
        clone._onSkillDeactivate = this._onSkillDeactivate;
        // NB. GOTCHA: if asitame is enabled, it closes over *our* horse and mood data, and not the clone's
        // this is assumed to be fine, since fork() is intended to be used after everything is added except skills,
        // but it does mean that if you want to compare different power stats or moods, you must call withAsiwotameru()
        // after fork() on each instance separately, which is a potential gotcha
        clone._extraSkillHooks = this._extraSkillHooks.slice();
        clone._assumeLane = this._assumeLane;
        return clone;
    }
    *build() {
        let horse = buildBaseStats(this._horse, this._raceParams.mood);
        let solverRng = new Random_1.Rule30CARng(this._rng.int32());
        let pacerRng = new Random_1.Rule30CARng(this._rng.int32()); // need this even if _pacer is null in case we forked from/to something with a pacer
        // (to keep the rngs in sync)
        const pacerHorse = this._pacer ? buildAdjustedStats(buildBaseStats(this._pacer, this._raceParams.mood), this._course, this._raceParams.groundCondition) : null;
        const wholeCourse = new Region_1.RegionList();
        wholeCourse.push(new Region_1.Region(0, this._course.distance));
        Object.freeze(wholeCourse);
        // GLOBAL BUNDLE: base (mood-adjusted, not course-adjusted) stats of the other runner
        const otherBase = buildBaseStats(this._otherHorse || this._horse, this._raceParams.mood);
        // Self = 1, Other = 2, Any = 3
        // not clear that "always activate" is the correct behavior for Perspective.Any, however, that's not used under normal usage
        const skillActivationChance = [0.0, Math.max(1 - 90 / horse.wisdom, 0.2), Math.max(1 - 90 / otherBase.wisdom, 0.2), 1.0];
        const makeSkill = buildSkillData.bind(null, horse, otherBase, this._raceParams, this._course, wholeCourse, this._parser);
        const skilldata = this._skills.flatMap(({ id, p, lv }) => makeSkill(id, p, lv));
        this._extraSkillHooks.forEach(h => h(skilldata, horse, this._course));
        // GLOBAL BUNDLE: one sampling seed pair per skill id (shared across perspectives) so adding or
        // removing another skill never shifts where this one activates
        // CMCOMPS: the seed comes from the skill id (not from the order the skills were added), so the
        // engine hooks (asitame, itidoriarasoi) also keep their positions when a skill is added
        const base = this._rng.pair();
        const idHash = (id) => {
            let h = 2166136261;
            for (let i = 0; i < id.length; ++i)
                h = Math.imul(h ^ id.charCodeAt(i), 16777619);
            return h >>> 0;
        };
        const sampleSeeds = new Map();
        const triggers = skilldata.map(sd => {
            const sp = this._samplePolicyOverride[sd.perspective].get(sd.skillId) || sd.samplePolicy;
            const known = sampleSeeds.get(sd.skillId);
            const seed = known != null ? known : [(base[0] ^ idHash(sd.skillId)) >>> 0, (base[1] ^ idHash('s' + sd.skillId)) >>> 0];
            if (known == null)
                sampleSeeds.set(sd.skillId, seed);
            return sp.sample(sd.regions, this.nsamples, new Random_1.Rule30CARng(seed[0], seed[1]));
        });
        const wisdomRngs = new Map(Array.from(this._wisdomSeeds.entries()).map(([id, seed]) => [id, new Random_1.Rule30CARng(...seed)]));
        // must come after skill activations are decided because conditions like base_power depend on base stats
        horse = buildAdjustedStats(horse, this._course, this._raceParams.groundCondition);
        let lastskills = null;
        for (let i = 0; i < this.nsamples; ++i) {
            let skills;
            if (lastskills != null) {
                skills = lastskills;
                lastskills = null;
            }
            else {
                skills = skilldata.map((sd, sdi) => ({
                    skillId: sd.skillId,
                    perspective: sd.perspective,
                    rarity: sd.rarity,
                    wisdomCheck: sd.wisdomCheck,
                    trigger: triggers[sdi][i % triggers[sdi].length],
                    extraCondition: sd.extraCondition,
                    effects: sd.effects,
                    tags: sd.tags
                })).filter(sd => !this._useWisdomChecks || !sd.wisdomCheck || wisdomRngs.get(sd.skillId).random() < skillActivationChance[sd.perspective]);
            }
            const backupPacerRng = new Random_1.Rule30CARng(pacerRng.lo, pacerRng.hi);
            const backupSolverRng = new Random_1.Rule30CARng(solverRng.lo, solverRng.hi);
            const pacer = pacerHorse ? new RaceSolver_1.RaceSolver({
                horse: pacerHorse,
                course: this._course,
                hp: HpPolicy_1.NoopHpPolicy,
                skills: this._pacerSkills,
                rng: pacerRng
            }) : null;
            const redo = yield new RaceSolver_1.RaceSolver({
                horse,
                course: this._course,
                skills,
                pacer,
                hp: this._hpPolicyFactory(this._course, this._raceParams, new Random_1.Rule30CARng(solverRng.int32())),
                rng: solverRng,
                onSkillActivate: this._onSkillActivate,
                onSkillDeactivate: this._onSkillDeactivate,
                assumeLaneMove: this._assumeLane
            });
            if (redo) {
                --i;
                pacerRng = backupPacerRng;
                solverRng = backupSolverRng;
                lastskills = skills;
            }
        }
    }
}
exports.RaceSolverBuilder = RaceSolverBuilder;

},
"vendor/Random": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Rule30CARng = void 0;
// random number generator based on cellular automata
// uses the chaotic nature of Wolfram rule 30 to generate random numbers[0]
// technically, you're not supposed to use multiple bits of each generation like this (uses four bits from each generation but generates
// two integers in parallel)
// however we don't actually need extremely robust randomness, we need something with a simple implementation and runs fast
// in practice as far as i can tell the randomness is actually extremely good; it is completely incompressible and passes PractRand[1]
// at least up to 16mb (at which point node runs out of memory for reasons i do not understand but are slightly concerning, since i think
// this should use a constant amount of memory)
// PractRand eventually ends up finding one suspicious DC6 test; this is eliminated by using only a single bit from each generation.
// faster than some random PCG implementation i found on github[2] and much simpler
//
// [0] https://legacy.cs.indiana.edu/~dgerman/2005midwestNKSconference/dgelbm.pdf
// [1] http://pracrand.sourceforge.net/
// [2] https://github.com/thomcc/pcg-random
class Rule30CARng {
    constructor(seedLo, seedHi = 0) {
        this.hi = seedHi >>> 0;
        this.lo = seedLo >>> 0;
    }
    step() {
        let rot = this.hi >>> 31;
        const rolhi = (this.hi << 1) | (this.lo >>> 31);
        const rollo = (this.lo << 1) | rot;
        rot = this.hi << 31;
        const rorhi = (this.hi >>> 1) | (this.lo << 31);
        const rorlo = (this.lo >>> 1) | rot;
        this.hi = rorhi ^ (this.hi | rolhi);
        this.lo = rorlo ^ (this.lo | rollo);
    }
    // NB. when sampling multiple bits it is MUCH BETTER to generate two integers at once like this
    // generating just `x` fails a PractRand FPF test at 4mb while using both is good until Node runs out of memory (“suspicious” DC6
    // result at 16mb)
    // why? i have no idea. it's convenient for the floats, at least. but you'd think it would be worse since the output should be more
    // correlated this way. who knows.
    // incidentally, there's a huge amount of design space here to explore which i have barely scratched the surface of. what bits to
    // sample, whether to sample both halves (hi and lo) of the state or just one, etc.
    // the current implementation has been arrived at experimentally using PractRand but is by no means the optimal design
    // oddly enough trying to make use of both hi and lo tends to make the results significantly worse, but it doesn't seem to matter much
    // which one is used. my initial thought was to use only lo since the right half of rule 30 is well-known to be more chaotic than the
    // left half. however hi does slightly better in practice, with no anomalies until 16mb. i suppose since it's circular the usual
    // left/right separation of rule 30 doesn't really apply?
    // ideally, it would be nice to get down to something that has good enough randomness but generates 8 bits per CA step instead of 4
    pair() {
        let x = 0 >>> 0, y = 0 >>> 0;
        for (let i = 0; i < 16; ++i) {
            x = (x << 2) | ((this.hi & 0x10000) >>> 15) | (this.hi & 1);
            y = (y << 2) | ((this.hi & 0x1000000) >>> 23) | ((this.hi & 0x100) >>> 8);
            this.step();
        }
        return [x, y];
    }
    // for very slightly better statistical properties
    //
    //     int32() {
    //         let k = 0;
    //         for (let i = 0; i < 32; ++i) {
    //             k = (k << 1) | (this.lo & 1);
    //             this.step();
    //         }
    //         return k >>> 0;
    //     }
    //
    // (obviously, would also have to also change random() to use int32())
    // this is about 3× slower
    int32() {
        let [x, y] = this.pair();
        // just throw away y because keeping that state around increases the size of rng instances and makes them harder to clone
        return x;
    }
    random() {
        const MASK_HI = 0x03ffffff >>> 0;
        const MASK_LO = 0x07ffffff >>> 0;
        const EXP = 0x8000000;
        const MANT = 0x20000000000000;
        // generate both low bits and high bits at once from the CA
        const [hi, lo] = this.pair();
        return ((hi & MASK_HI) * EXP + (lo & MASK_LO)) / MANT;
    }
    uniform(upper) {
        const mask = -1 >>> Math.clz32((upper - 1) | 1);
        let n = 0;
        do {
            n = this.int32() & mask;
        } while (n >= upper);
        return n;
    }
}
exports.Rule30CARng = Rule30CARng;

},
"vendor/Region": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegionList = exports.Region = void 0;
// half-open interval [start,end)
class Region {
    constructor(start, end) {
        this.start = start;
        this.end = end;
    }
    intersect(other) {
        const start = Math.max(this.start, other.start);
        const end = Math.min(this.end, other.end);
        if (end <= start) {
            return new Region(-1, -1);
        }
        else {
            return new Region(start, end);
        }
    }
    fullyContains(other) {
        return this.start <= other.start && this.end >= other.end;
    }
}
exports.Region = Region;
class RegionList extends Array {
    rmap(f) {
        const out = new RegionList();
        this.forEach(r => {
            const newr = f(r);
            if (Array.isArray(newr)) {
                newr.forEach(nr => {
                    if (nr.start > -1) {
                        out.push(nr);
                    }
                });
            }
            else if (newr.start > -1) {
                out.push(newr);
            }
        });
        return out;
    }
    union(other) {
        const u = [];
        const r = new RegionList();
        u.push.apply(u, this);
        u.push.apply(u, other);
        if (u.length == 0) {
            return r;
        }
        u.sort((a, b) => a.start - b.start);
        r.push(u.reduce((a, b) => {
            if (a.fullyContains(b)) {
                return a;
            }
            else if (a.start <= b.start && b.start < a.end) {
                return new Region(a.start, b.end);
            }
            else if (a.start < b.end && b.end <= a.end) {
                return new Region(b.start, a.end);
            }
            else {
                r.push(a);
                return b;
            }
        }));
        return r;
    }
}
exports.RegionList = RegionList;

},
"vendor/assert": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assert = assert;
/**
 * Browser-safe stand-in for `node:assert`'s strict export, used by the vendored
 * uma-skill-tools sources. Only the call forms the engine uses are provided.
 */
function assert(condition, message) {
    if (!condition)
        throw new Error(message ?? 'assertion failed');
}

},
"vendor/data": function (require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.skills = exports.courses = void 0;
exports.registerCourses = registerCourses;
exports.registerSkills = registerSkills;
exports.courses = Object.create(null);
exports.skills = Object.create(null);
function registerCourses(table) {
    for (const k of Object.keys(exports.courses))
        delete exports.courses[k];
    Object.assign(exports.courses, table);
}
function registerSkills(table) {
    for (const k of Object.keys(exports.skills))
        delete exports.skills[k];
    Object.assign(exports.skills, table);
}

}
  };
  var cache = {};
  function resolve(from, req) {
    var parts = from.split("/");
    parts.pop();
    req.split("/").forEach(function (p) {
      if (p === "..") parts.pop();
      else if (p !== ".") parts.push(p);
    });
    return parts.join("/");
  }
  function load(id) {
    if (cache[id]) return cache[id].exports;
    var module = (cache[id] = { exports: {} });
    defs[id].call(null, function (r) {
      return load(resolve(id, r));
    }, module, module.exports);
    return module.exports;
  }
  window.CMRace = load("race");
})();
