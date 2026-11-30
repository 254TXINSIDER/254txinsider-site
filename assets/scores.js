// 254 Scoreboard data. Updated by the daily update. Powers https://254txinsider.com/scoreboard/
// sport: { k, n (name), g ("Boys" | "Girls" | "Boys & girls"), season (text), status ("playoffs" | "season" | "off"), when (shown when off), note,
//   tracker: { round, next, alive: [{ t, c, r, n }], out: [{ t, c, r, n }] }   (playoffs only)
//   games: [{ d, lv ("HS" | "College"), t1, s1, t2, s2, note, where }]          (finals; t1 = the 254 team)
//   up:    [{ d, lv, t1, t2, time, where, note }] }                            (upcoming)
window.SCORES = {
  "updated": "2026-11-30",
  "sports": [
    {
      "k": "football",
      "n": "Football",
      "g": "Boys",
      "season": "August to December",
      "status": "playoffs",
      "note": "UIL regional finals (4A, 3A, 2A) and six-man state semifinals are Friday, Dec. 4, at 7 p.m. UMHB plays at Wisconsin-Whitewater Dec. 5 at noon Central in the D-III third round. No. 2 seed Tarleton State hosts Montana Dec. 5 in the FCS second round. Baylor finished 6-6 after a 30-27 loss at Houston and named UTSA's Jeff Traylor head coach Nov. 29; bowl picks are Dec. 6.",
      "tracker": {
        "round": "Regional finals and six-man state semifinals, Friday, Dec. 4",
        "next": "All five games kick off at 7 p.m. Friday, Dec. 4 (Dave Campbell's, Tyler Morning Telegraph, AP pairings)",
        "alive": [
          {
            "t": "Stephenville",
            "c": "4A-I",
            "r": "13-0",
            "n": "Region III final vs. Stafford (11-2), 7 p.m. Fri., Dec. 4, Reeves Stadium, Round Rock"
          },
          {
            "t": "Robinson",
            "c": "4A-II",
            "r": "11-2",
            "n": "Region IV final vs. Wimberley (12-0), 7 p.m. Fri., Dec. 4, Hutto Memorial Stadium"
          },
          {
            "t": "Lorena",
            "c": "3A-I",
            "r": "11-2",
            "n": "Region III final vs. Columbus (13-0), 7 p.m. Fri., Dec. 4, Tigerland Stadium, College Station"
          },
          {
            "t": "Bremond",
            "c": "2A-II",
            "r": "13-0",
            "n": "Region IV final vs. La Villa (12-1), 7 p.m. Fri., Dec. 4, Memorial Stadium, Victoria"
          },
          {
            "t": "Mount Calm",
            "c": "6-Man D-II",
            "r": "12-1",
            "n": "State semifinal vs. Strawn (11-2), 7 p.m. Fri., Dec. 4, Wildcat Stadium, Godley"
          }
        ],
        "out": [
          {
            "t": "La Vega",
            "c": "4A-II",
            "r": "12-1",
            "n": "Lost to Wimberley, regional semifinal (published final scores differ)"
          },
          {
            "t": "Cameron Yoe",
            "c": "3A-I",
            "r": "11-2",
            "n": "Lost 62-21 to Lorena, regional semifinal"
          },
          {
            "t": "Whitney",
            "c": "3A-I",
            "r": "11-2",
            "n": "Lost 59-42 to Gunter, regional semifinal"
          },
          {
            "t": "Rosebud-Lott",
            "c": "2A-I",
            "r": "11-2",
            "n": "Lost 48-14 to Shiner, regional semifinal"
          },
          {
            "t": "Goldthwaite",
            "c": "2A-II",
            "r": "12-1",
            "n": "Lost 12-7 to Santo, regional semifinal"
          },
          {
            "t": "Aquilla",
            "c": "6-Man D-I",
            "r": "12-1",
            "n": "Lost 115-90 to Union Hill, state quarterfinal"
          },
          {
            "t": "Waco Valor Prep",
            "c": "TAPPS 6-Man D-II",
            "r": "",
            "n": "STATE CHAMPION: beat Keller Harvest 68-44 for a second straight title"
          },
          {
            "t": "Central Texas Christian (Temple)",
            "c": "TAPPS 11-Man D-IV",
            "r": "9-3",
            "n": "Lost 55-22 to Dallas First Baptist, state final"
          },
          {
            "t": "China Spring",
            "c": "4A-I",
            "r": "4-8",
            "n": "Lost 36-12 to Stafford, area round"
          },
          {
            "t": "Crawford",
            "c": "2A-II",
            "r": "",
            "n": "Lost 46-23 to Wellington, area round"
          },
          {
            "t": "San Saba",
            "c": "2A-I",
            "r": "",
            "n": "Lost 55-3 to Muenster, area round"
          },
          {
            "t": "Oglesby",
            "c": "6-Man D-I",
            "r": "",
            "n": "Lost 100-86 to Union Hill, area round"
          },
          {
            "t": "Belton",
            "c": "5A-II",
            "r": "8-4",
            "n": "Lost 57-14 to South Oak Cliff, area round"
          },
          {
            "t": "Axtell",
            "c": "2A-I",
            "r": "",
            "n": "Lost 28-16 to De Leon, area round"
          },
          {
            "t": "Harker Heights",
            "c": "",
            "r": "",
            "n": "Lost 31-27 to Red Oak, bi-district"
          },
          {
            "t": "Killeen Ellison",
            "c": "",
            "r": "",
            "n": "Lost 31-21 to Midlothian Heritage, bi-district"
          },
          {
            "t": "Lake Belton",
            "c": "",
            "r": "",
            "n": "Lost 55-0 to North Crowley, bi-district"
          }
        ]
      },
      "games": [
        {
          "d": "2026-11-28",
          "lv": "College",
          "t1": "UMHB",
          "s1": 35,
          "t2": "Trinity",
          "s2": 14,
          "note": "NCAA D-III second round; UMHB 10-1, at Wisconsin-Whitewater next",
          "where": "Crusader Stadium, Belton"
        },
        {
          "d": "2026-11-28",
          "lv": "College",
          "t1": "Baylor",
          "s1": 27,
          "t2": "No. 17 Houston",
          "s2": 30,
          "note": "50-yard FG as time expired; Baylor finishes 6-6, 4-5 Big 12",
          "where": "TDECU Stadium, Houston"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Stephenville",
          "s1": 41,
          "t2": "Bay City",
          "s2": 16,
          "note": "4A-I regional semifinal",
          "where": "Hutto"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Robinson",
          "s1": 49,
          "t2": "Brownwood",
          "s2": 35,
          "note": "4A-II regional semifinal",
          "where": "Godley"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Lorena",
          "s1": 62,
          "t2": "Cameron Yoe",
          "s2": 21,
          "note": "3A-I regional semifinal",
          "where": "Eagle Stadium, Salado"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Bremond",
          "s1": 44,
          "t2": "Junction",
          "s2": 32,
          "note": "2A-II regional semifinal",
          "where": "Cedar Park"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Mount Calm",
          "s1": 55,
          "t2": "Ladonia Fannindel",
          "s2": 6,
          "note": "Six-man D-II state quarterfinal",
          "where": ""
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Whitney",
          "s1": 42,
          "t2": "Gunter",
          "s2": 59,
          "note": "3A-I regional semifinal",
          "where": "Bedford"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Rosebud-Lott",
          "s1": 14,
          "t2": "Shiner",
          "s2": 48,
          "note": "2A-I regional semifinal",
          "where": "House Park, Austin"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Goldthwaite",
          "s1": 7,
          "t2": "Santo",
          "s2": 12,
          "note": "2A-II regional semifinal",
          "where": "Dublin"
        },
        {
          "d": "2026-11-27",
          "lv": "HS",
          "t1": "Aquilla",
          "s1": 90,
          "t2": "Union Hill",
          "s2": 115,
          "note": "Six-man D-I state quarterfinal",
          "where": ""
        },
        {
          "d": "2026-11-21",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 31,
          "t2": "North Alabama",
          "s2": 24,
          "note": "Finished 12-0, outright UAC champion; FCS bracket revealed Nov. 22 on ESPNU",
          "where": "Florence, Ala."
        }
      ],
      "up": [
        {
          "d": "2026-12-04",
          "lv": "HS",
          "t1": "Stephenville",
          "t2": "Stafford",
          "time": "7 p.m.",
          "where": "Reeves Stadium, Round Rock",
          "note": "4A-I Region III final"
        },
        {
          "d": "2026-12-04",
          "lv": "HS",
          "t1": "Robinson",
          "t2": "Wimberley",
          "time": "7 p.m.",
          "where": "Hutto Memorial Stadium",
          "note": "4A-II Region IV final"
        },
        {
          "d": "2026-12-04",
          "lv": "HS",
          "t1": "Lorena",
          "t2": "Columbus",
          "time": "7 p.m.",
          "where": "Tigerland Stadium, College Station",
          "note": "3A-I Region III final"
        },
        {
          "d": "2026-12-04",
          "lv": "HS",
          "t1": "Bremond",
          "t2": "La Villa",
          "time": "7 p.m.",
          "where": "Memorial Stadium, Victoria",
          "note": "2A-II Region IV final"
        },
        {
          "d": "2026-12-04",
          "lv": "HS",
          "t1": "Mount Calm",
          "t2": "Strawn",
          "time": "7 p.m.",
          "where": "Wildcat Stadium, Godley",
          "note": "Six-man D-II state semifinal"
        },
        {
          "d": "2026-12-05",
          "lv": "College",
          "t1": "UMHB",
          "t2": "Wisconsin-Whitewater",
          "time": "Noon CT",
          "where": "Whitewater, Wis.",
          "note": "NCAA D-III third round"
        },
        {
          "d": "2026-12-05",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "Montana",
          "time": "TBA (ESPN+)",
          "where": "Memorial Stadium, Stephenville",
          "note": "FCS playoffs second round; Tarleton is the No. 2 seed"
        }
      ]
    },
    {
      "k": "volleyball",
      "n": "Volleyball",
      "g": "Girls",
      "season": "August to November",
      "status": "season",
      "note": "UIL season is over: Clifton won the 3A Division II state title Nov. 20 and Salado was 4A Division I runner-up. No. 20 Baylor (18-10) is a No. 5 seed in the NCAA Tournament and opens against Eastern Kentucky Friday, Dec. 4, at 3:30 p.m. Central in West Lafayette, Ind.",
      "games": [
        {
          "d": "2026-11-27",
          "lv": "College",
          "t1": "No. 20 Baylor",
          "s1": 2,
          "t2": "Cincinnati",
          "s2": 3,
          "note": "25-21, 19-25, 24-26, 25-19, 13-15; Baylor 18-10",
          "where": "Fifth Third Arena, Cincinnati"
        },
        {
          "d": "2026-11-25",
          "lv": "College",
          "t1": "No. 20 Baylor",
          "s1": 3,
          "t2": "West Virginia",
          "s2": 0,
          "note": "25-22, 25-19, 26-24; Baylor 18-9, 10-7 Big 12",
          "where": "Hope Coliseum, Morgantown, W.Va."
        },
        {
          "d": "2026-11-22",
          "lv": "College",
          "t1": "Baylor",
          "s1": 2,
          "t2": "Arizona State",
          "s2": 3,
          "note": "Baylor 17-9, 9-7 Big 12"
        },
        {
          "d": "2026-11-20",
          "lv": "College",
          "t1": "Baylor",
          "s1": 3,
          "t2": "Iowa State",
          "s2": 2
        },
        {
          "d": "2026-11-20",
          "lv": "HS",
          "t1": "Clifton",
          "s1": 3,
          "t2": "Wall",
          "s2": 0,
          "note": "3A-II state final: 25-21, 25-23, 25-19. State champion",
          "where": "Curtis Culwell Center, Garland"
        },
        {
          "d": "2026-11-20",
          "lv": "HS",
          "t1": "Salado",
          "s1": 0,
          "t2": "Decatur",
          "s2": 3,
          "note": "4A-I state final: 23-25, 21-25, 21-25",
          "where": "Curtis Culwell Center, Garland"
        }
      ],
      "up": [
        {
          "d": "2026-12-04",
          "lv": "College",
          "t1": "Baylor",
          "t2": "Eastern Kentucky",
          "time": "3:30 p.m.",
          "where": "West Lafayette, Ind.",
          "note": "NCAA first round; ESPN+"
        }
      ]
    },
    {
      "k": "basketball-boys",
      "n": "Boys Basketball",
      "g": "Boys",
      "season": "November to March",
      "status": "season",
      "note": "High school season is underway. Area scores are added as schools and local media report them.",
      "games": [
        {
          "d": "2026-11-27",
          "lv": "College",
          "t1": "Baylor",
          "s1": 69,
          "t2": "TCU",
          "s2": 88,
          "note": "Players Era 16 third-place game; Baylor 5-3",
          "where": "T-Mobile Arena, Las Vegas"
        },
        {
          "d": "2026-11-26",
          "lv": "College",
          "t1": "Baylor",
          "s1": 64,
          "t2": "No. 22 Gonzaga",
          "s2": 72,
          "note": "Players Era semifinal; Baylor 5-2",
          "where": "T-Mobile Arena, Las Vegas"
        },
        {
          "d": "2026-11-24",
          "lv": "College",
          "t1": "Baylor",
          "s1": 68,
          "t2": "No. 15 Alabama",
          "s2": 63,
          "note": "Players Era, Baylor 5-1",
          "where": "Las Vegas"
        },
        {
          "d": "2026-11-24",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 87,
          "t2": "Weber State",
          "s2": 89,
          "note": "OT; Tarleton 4-3",
          "where": "Ogden, Utah"
        },
        {
          "d": "2026-11-24",
          "lv": "College",
          "t1": "UMHB",
          "s1": 62,
          "t2": "No. 6 UW-Stevens Point",
          "s2": 79,
          "where": "Stevens Point, Wis."
        },
        {
          "d": "2026-11-22",
          "lv": "College",
          "t1": "UMHB",
          "s1": 87,
          "t2": "Aurora",
          "s2": 80,
          "where": "Aurora, Ill."
        },
        {
          "d": "2026-11-19",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 51,
          "t2": "No. 18 USC",
          "s2": 96,
          "where": "Los Angeles",
          "note": "Tarleton 4-2"
        },
        {
          "d": "2026-11-18",
          "lv": "College",
          "t1": "Baylor",
          "s1": 104,
          "t2": "Jackson State",
          "s2": 55,
          "where": "Foster Pavilion, Waco"
        }
      ],
      "up": [
        {
          "d": "2026-11-30",
          "lv": "College",
          "t1": "UMHB",
          "t2": "Hendrix",
          "time": "6 p.m.",
          "where": "Mayborn Campus Center, Belton"
        },
        {
          "d": "2026-12-05",
          "lv": "College",
          "t1": "Baylor",
          "t2": "Memphis",
          "time": "11 a.m.",
          "where": "Check Baylor Athletics for site"
        }
      ]
    },
    {
      "k": "basketball-girls",
      "n": "Girls Basketball",
      "g": "Girls",
      "season": "November to March",
      "status": "season",
      "note": "High school season is underway. Area scores are added as schools and local media report them.",
      "games": [
        {
          "d": "2026-11-28",
          "lv": "College",
          "t1": "No. 25 Baylor",
          "s1": 70,
          "t2": "Seton Hall",
          "s2": 60,
          "note": "Paradise Jam; Baylor finished the event unbeaten",
          "where": "St. Thomas, U.S. Virgin Islands"
        },
        {
          "d": "2026-11-27",
          "lv": "College",
          "t1": "No. 25 Baylor",
          "s1": 84,
          "t2": "Penn State",
          "s2": 56,
          "note": "Paradise Jam; Baylor 7-1",
          "where": "St. Thomas, U.S. Virgin Islands"
        },
        {
          "d": "2026-11-22",
          "lv": "College",
          "t1": "Baylor",
          "s1": 96,
          "t2": "Northern Kentucky",
          "s2": 42,
          "where": "Foster Pavilion, Waco"
        },
        {
          "d": "2026-11-21",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 61,
          "t2": "Nicholls",
          "s2": 57,
          "note": "OT",
          "where": "Thibodaux, La."
        },
        {
          "d": "2026-11-20",
          "lv": "College",
          "t1": "Baylor",
          "s1": 69,
          "t2": "USC",
          "s2": 78,
          "where": "Intuit Dome, Inglewood, Calif."
        },
        {
          "d": "2026-11-19",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 58,
          "t2": "Louisiana",
          "s2": 63,
          "where": "Away",
          "note": "Tarleton 2-3"
        }
      ],
      "up": [
        {
          "d": "2026-11-30",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "East Texas A&M",
          "time": "7 p.m.",
          "where": "EECU Center, Stephenville"
        },
        {
          "d": "2026-12-02",
          "lv": "College",
          "t1": "Baylor",
          "t2": "North Texas",
          "time": "6:30 p.m.",
          "where": "Denton",
          "note": "ESPN+"
        }
      ]
    },
    {
      "k": "cross-country",
      "n": "Cross Country",
      "g": "Boys & girls",
      "season": "August to November",
      "status": "off",
      "when": "Fall season is complete. Back in August.",
      "games": [],
      "up": []
    },
    {
      "k": "band",
      "n": "UIL Marching Band",
      "g": "Boys & girls",
      "season": "Fall (marching), spring (concert)",
      "status": "off",
      "when": "Marching season is wrapping up. Concert and sight-reading results come in the spring.",
      "games": [],
      "up": []
    },
    {
      "k": "soccer-boys",
      "n": "Boys Soccer",
      "g": "Boys",
      "season": "January to April",
      "status": "off",
      "when": "Season starts in January.",
      "games": [],
      "up": []
    },
    {
      "k": "soccer-girls",
      "n": "Girls Soccer",
      "g": "Girls",
      "season": "January to April",
      "status": "off",
      "when": "Season starts in January.",
      "games": [],
      "up": []
    },
    {
      "k": "baseball",
      "n": "Baseball",
      "g": "Boys",
      "season": "February to June",
      "status": "off",
      "when": "Season starts in February.",
      "games": [],
      "up": []
    },
    {
      "k": "softball",
      "n": "Softball",
      "g": "Girls",
      "season": "February to June",
      "status": "off",
      "when": "Season starts in February.",
      "games": [],
      "up": []
    },
    {
      "k": "track",
      "n": "Track & Field",
      "g": "Boys & girls",
      "season": "February to May",
      "status": "off",
      "when": "Season starts in February.",
      "games": [],
      "up": []
    }
  ]
};
