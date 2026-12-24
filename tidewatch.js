// Tidewatch fabric on the original 32px grid. Each row starts at x=7,
// y=11. Dots leave the underlying skin, weapons and outline untouched.
// Poses share the last pattern when aim and fire have identical clothing.
const tidewatch = (() => {
    const palette = {
        a:"#102331", b:"#153647", c:"#164D5C", d:"#1A6672", e:"#298E91",
        f:"#62CBBB", g:"#D4EDCF", y:"#E99839", w:"#FFE5A1", l:"#866043"
    };
    const patterns = {
        mason: [
            [
                "", "", "", "",
                ".....f......f", "......befgfb", "......bbdebb", "......ybabbc",
                "......cbabbc", "......bbabbc", "......fcabyy", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "",
                "", "", "", "",
                "", ".....cbbabbcd", ".....ffcabyyd", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        james: [
            [
                "", "", "", ".ee............ee",
                ".efc..........cef", ".ywdb........bbcd", "..ylb.dbccbd.ddd", "..bc",
                "", "....acdcabcl", "...accbbabbb", "...acddcyldd",
                "...acbbblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".ee............ee",
                ".efc..........cef", ".ywdb........bbc", "..ylb.dbccbd.ddd", "..bc..dbabdc",
                "", "", ".....cbbabbb", "....addcyldd",
                "....abbblabb", "", "........aaaaa", "........bbbbc",
                "..........bbd", "..........bba", "..........abb"
            ],
            [
                "", "", "", ".ee............ee",
                ".efc..........cef", ".ywdb........bbc", "..ylb.dbccbd.ddd", "..bc..dbabdc",
                "", "", "....acbbabbb", "...acddcyldd",
                "...acbbblabb", "", "........aaaaa", "........bbbbc",
                "..........bbd", "..........bba", "..........abb"
            ]
        ],
        cody: [
            [
                "", "..fe..........ff", "....f........f", ".dd.ceeeeeeeec.ee",
                ".efb.cffffffc.cef", ".ywdbfbddddbfbbcd", "..y..e......e", "..b",
                "..c", "..c", "..cd........e", ".....d.cylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "..fe..........ff", "....f........f", ".dd.ceeeeeeeec.ee",
                ".efb.cffffffc.cef", ".ywdbfbddddbfbbcd", "..y", "..b",
                "..c", "..c...........ccc", "..cd........e", ".......cylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "..fe..........ff", "....f........f", ".dd.ceeeeeeeec.e",
                ".efb.cffffffc.ce", ".yw.bfbddddbfdbc", ".c", ".c",
                ".c", ".c............bb", ".ccb........e", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        britney: [
            [
                "", "", "", ".....ee....ee",
                ".....fg....gf", ".....dbefg", ".....e", "",
                "", ".....cbbabbcd", ".....ffdabyyd", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "",
                "...........gf", "........fgfbd", ".......bdebbd", ".....eybabbcd",
                ".....dcbabbcd", ".....cbbabbcd", ".....ffdabyyd", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "",
                "...........g", ".......efgfb", "......bbdebb", ".....eybabbcd",
                ".....dcbabbcd", ".....cbbabbcd", ".....ffdabyyd", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        zach: [
            [
                "", "", "", ".eeece......eceee",
                ".efcfcddddddcfcef", ".ywcc.cbffbc..bcd", "..ylc.dbccb", "..bcc.dbabd",
                "......dcabcy", "......dcabcl", "......bbabbb", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "..ee........ec",
                "..fcf", "..wccac", "...lcb", "....e",
                "", ".....cdcabcll", ".....cbbabbbc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "..ee........e",
                "..fcf", "..wccac", "..ylcb", "...ce",
                "", ".....cdcabcll", ".....cbbabbbc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        brady: [
            [
                "", "", "", ".eeece......eceee",
                ".efbfcbbbbbbcfcef", ".ywbb.cbffbc.bbcd", "..ylb.dbc", "",
                "", ".......cabcl.aaa", "..aaa.bbabbb.bbc", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".eeece......eceee",
                ".efbfcbbbbccc", ".yw", "..y", "..b.....a...caaaaa",
                "..........cy", ".....cdcabcll", ".....cbbabbbc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".eeece......eceee",
                "cefbfcbbbbc", "c", "c", "c.....d..b..caaa",
                "........abcy", ".....cdcabcll", ".....cbbabbbc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        selena: [
            [
                "", "", "", "",
                "....e.....bddf", "...y.....cddfdd", "..ec....abyybddd", "..dd.....bwybddd",
                "...d....ablledd", ".......cabddb", "......fdabcfe", "",
                "", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "...e",
                "..ffe.....bddfcd", ".dyyc....cddfccdd", ".dec....abyyb.cdd", "..d......bwyb..d",
                "........ablle", ".......cabddb", "......fdabcfe", "",
                "", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "",
                "...fe......ddfc", "..yyc......dfccc", ".cec........bdccc", ".ccd.........ddcc",
                ".c......ab....d.c", ".cc....cabd....cc", ".c....fdabcfe...c", ".c..............c",
                "", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        radhesh: [
            [
                "", "", "", "....c........c",
                ".efcfd......dfcef", ".ywff.dcffcd.fbcd", "......yyabef", "......fyabdd",
                "......ababab", "......dcabcd", "", "",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", "", ".....bba..abb"
            ]
        ],
        rork: [
            [
                "", "", "", "....b",
                ".efbfc........cef", ".y.db.fddddf.bbcd", "....d.abbbaa.d.d", "......d",
                "", "...........e.b.b", "....b.baaaab.b.b", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "",
                ".efb..........ce", ".ywd...dd", "..yl", "..bc.........bbb.b",
                "..dc..a...ba.ddc.c", "..dc.ce..eeec", ".......aaaabc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "....b",
                ".ef..b........c.f", ".yw...fd", "..y", "..b.........cbb.bb",
                "..d..c...bb.cdc.cd", "..d.bc..eeee", "......baaaabc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        bas: [
            [
                "", "", "", "...eb........be",
                "..ggcf......bffg", "..yyefb....bfeby", "..eee.e....e.eeb", "..bce.f....e.ee",
                "..eee.c....e.eb", "..eee.e....e.b", "..bbb.b....e", "......d....d",
                "......b....b", ".....c......c", "", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "...eb........be",
                "..ggcf......bffg", "..yyefb....bfeby", "..eee.e....e.ee", "..bce.f....e.eb",
                "..eee.c....e.b", "..eee.e....e", "..bbb.b....b", "......d....d",
                "......b....bb", ".....c......c", "", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "...eb........be",
                "..ggcf......bffg", "..yyefb....bfeby", "..eee.e....e.eeb", "..bce.f....e.eeb",
                "..eee.c....e.ee", "..eee.e....e.eb", "..bbb.b....e.b", "......d....d",
                "......b....b", ".....c", "", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        knox: [
            [
                "", "", "", ".....e......e",
                ".....fgddddgf", "......befgfb", "......bbdebb", "...........c",
                "", "......bba", "......fdabyy", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".....e......e",
                ".....f.dd", "", "............d", "...........cd",
                "..........bcd", ".........bbcd", ".....ffdabyyd", ".....ddcylddd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".....e......e",
                "......gd", "", "...........b", "..........bc",
                ".........bbc", "........abbcd", ".....ffdabyyd", ".....ddcylddd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        nathan: [
            [
                "", "", "", ".eeea........aeee",
                ".efbfcdccccdcfcef", ".ywcb.fddddf.bbcd", "..ylb.abbbaa.acc", "..bca.deeeed.b",
                "..aca.abbbba.b", "..acb.eeeeee.b", "..baa.baaaab.b", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "..ee.........aee",
                "..fcf", "..waabfddddfbc", "..ylababbbaabb", "...cccdeeeedca",
                "", ".....ceeeeeec", ".....cbaaaabc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", "..ee.........ce",
                ".efcf", ".ywacbfddddfb", ".bylcbabbbaab", "..bcccdeeeedc",
                "", ".....ceeeeeec", ".....cbaaaabc", ".....ddcylddd",
                ".....bbblabbb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        gregory: [
            [
                "", "", "", "....c........c",
                ".fggcf......cffgf", ".cyyefcccccc.eby", ".....eeeabyy", "......fyabey",
                "......ccabee", "......eeabcc", "......feabcf", "......dcyldd",
                "......bblabb", "", "", ".....cb....bc",
                ".....dbb..bbd", "", ".....bba..abb"
            ],
            [
                "", "", "", "....c........c",
                "..ggcfe", ".............cby", "", "............c",
                "..........cee", "......ccabeee", ".....efeabcfe", ".....ddcylddd",
                "......bblabb", "", "", ".....cb....bc",
                ".....dbb..bbd", "", ".....bba..abb"
            ],
            [
                "", "", "", "....c........e",
                ".fggcf.....eeffg", "............feby", "............e", "...........ye",
                ".........bcee", "......ccabeee", ".....efeabcfe", ".....ddcylddd",
                "......bblabb", "", "", ".....cb....bc",
                ".....dbb..bbd", "", ".....bba..abb"
            ]
        ],
        william: [
            [
                "", "", "", ".eeede......edeee",
                ".efdfb......bfcef", ".ywdb.cbf....bbcd", "", "",
                "...........y.a", "....a.d...cl.b", "..aab.b..bbb.b", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".eeede......edeee",
                ".efdfb......bfcef", ".ywdb.cbffbc.dbcd", "..yld.dbcc...dbd", "..b",
                "..d", "..d..........b", "..d..cb....b.b", "..........dd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".eeede......edeee",
                ".efdfb......bfcef", ".ywdb.cbffbc.dbcd", "..yld.dbc....dbd", "",
                "", "...........l", "....dc....bb", ".........ldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        noah: [
            [
                "", "", "", ".eeede......edeee",
                ".efdfd......dfcef", ".ywdc.c....c.dbcd", "..ylc.d....d.ddc", "..bcc.dbabdc.ddc",
                "..ddc.dcabcy.ddc", "..ddc.dcabcl.ddc", "..bbc.bbabbb.bbc", "......dcyldd",
                "......bblabb", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ],
        boomer: [
            [
                "", "", "", ".eeebe......ebeee",
                ".efcfdcddddcdfcef", ".ywcc.fddddf.cbcd", "...lc.abbbaa.ccc", "",
                "", "...aa.eeee...a", "..acc.baa..b...a", "......dc..dd",
                "........la", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".ee.be......ebeee",
                ".ef", ".yw", "..y.cbabb.....c", "...cccdee....d..b",
                "...........a", "....c.eeeeee.c", "....c.baaaab.c", "....c.dcyldd.c",
                "....c........c", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ],
            [
                "", "", "", ".e.ed......eebee",
                "ce", "cy", ".c.lcbab.....c", "..bcccde....c..b",
                "..........b", "....c.eeeeee.c", "....c.baaaab.c", "....c.dcyldd.c",
                "....c........c", "", ".....aaaaaaaa", ".....cbbbbbbc",
                ".....dbb..bbd", ".....abb..bba", ".....bba..abb"
            ]
        ]
    };
    const frames=new WeakMap();
    function sprite(unit, image){
        if(unit.outfit!==1 || !image?.complete || image.naturalWidth!==32 || image.naturalHeight!==32)return image;
        const poses=patterns[unit.type];
        if(!poses)return image;
        if(frames.has(image))return frames.get(image);
        const config=survivorCombatPoseConfig[unit.type];
        const pose=image===config?.shootImage?2:image===config?.aimImage?1:0;
        const rows=poses[Math.min(pose,poses.length-1)];
        const frame=document.createElement("canvas");
        frame.width=frame.height=32;
        const g=frame.getContext("2d");
        g.drawImage(image,0,0);
        rows.forEach((row,y)=>{
            for(let x=0;x<row.length;x++){
                const color=palette[row[x]];
                if(!color)continue;
                g.fillStyle=color;
                g.fillRect(x+7,y+11,1,1);
            }
        });
        frames.set(image,frame);
        return frame;
    }
    return {sprite};
})();
