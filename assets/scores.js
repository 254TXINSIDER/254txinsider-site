// 254 Scoreboard data. Updated by the daily update. Powers https://254txinsider.com/scoreboard/
// sport: { k, n (name), g ("Boys" | "Girls" | "Boys & girls"), season (text), status ("playoffs" | "season" | "off"), when (shown when off), note,
//   tracker: { round, next, alive: [{ t, c, r, n }], out: [{ t, c, r, n }] }   (playoffs only)
//   games: [{ d, lv ("HS" | "College"), t1, s1, t2, s2, note, where }]          (finals; t1 = the 254 team)
//   up:    [{ d, lv, t1, t2, time, where, note }] }                            (upcoming)
window.SCORES = {
  "updated": "2027-01-02",
  "sports": [
    {
      "k": "football",
      "n": "Football",
      "g": "Boys",
      "season": "August to January (bowls)",
      "status": "off",
      "note": "Baylor lost 31-28 to Missouri in the Texas Bowl on Dec. 31 to finish 6-7. Stephenville won the UIL 4A Division I state title Dec. 19, and Robinson finished 4A Division II state runner-up Dec. 18.",
      "games": [
        {
          "d": "2026-12-31",
          "lv": "College",
          "t1": "Baylor",
          "s1": 28,
          "t2": "Missouri",
          "s2": 31,
          "note": "Kinder's Texas Bowl; Baylor finishes 6-7",
          "where": "Reliant Stadium, Houston"
        },
        {
          "d": "2026-12-19",
          "lv": "HS",
          "t1": "Stephenville",
          "s1": 38,
          "t2": "Lindale",
          "s2": 0,
          "note": "UIL 4A Division I state final; Stephenville state champions",
          "where": ""
        },
        {
          "d": "2026-12-18",
          "lv": "HS",
          "t1": "Robinson",
          "s1": 0,
          "t2": "Brock",
          "s2": 41,
          "note": "UIL 4A Division II state final; Robinson state runner-up",
          "where": ""
        }
      ],
      "up": [],
      "when": "Season is complete. Back in August."
    },
    {
      "k": "volleyball",
      "n": "Volleyball",
      "g": "Girls",
      "season": "August to November",
      "status": "off",
      "note": "UIL season is over: Clifton won the 3A Division II state title Nov. 20 and Salado was 4A Division I runner-up. No. 20 Baylor (18-10) is a No. 5 seed in the NCAA Tournament and opens against Eastern Kentucky Friday, Dec. 4, at 3:30 p.m. Central in West Lafayette, Ind.",
      "games": [],
      "up": [],
      "when": "Season is complete. Back in August."
    },
    {
      "k": "basketball-boys",
      "n": "Boys Basketball",
      "g": "Boys",
      "season": "November to March",
      "status": "season",
      "note": "District play is underway in high school; Lake Belton (20-2) plays at Temple Jan. 2. Baylor's men (10-3) open Big 12 play Jan. 2 against Kansas State. High school scores come from MaxPreps pages updated by the schools.",
      "games": [
        {
          "d": "2026-12-30",
          "lv": "College",
          "t1": "UMHB",
          "s1": 70,
          "t2": "Augustana (Ill.)",
          "s2": 61,
          "note": "Mary Hardin-Baylor Tournament, Belton",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "College",
          "t1": "UMHB",
          "s1": 86,
          "t2": "North Central (Ill.)",
          "s2": 68,
          "note": "UMHB 8-4",
          "where": "Mayborn Campus Center, Belton"
        },
        {
          "d": "2026-12-29",
          "lv": "College",
          "t1": "Baylor",
          "s1": 112,
          "t2": "Mississippi Valley State",
          "s2": 49,
          "note": "Baylor 10-3; 60th straight non-conference home win",
          "where": "Foster Pavilion, Waco"
        },
        {
          "d": "2026-12-28",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 77,
          "t2": "West Florida",
          "s2": 70,
          "note": "Tarleton 10-5",
          "where": "EECU Center, Stephenville"
        },
        {
          "d": "2026-12-21",
          "lv": "College",
          "t1": "UMHB",
          "s1": 67,
          "t2": "Ohio Northern",
          "s2": 71,
          "where": "Daytona Beach, Fla."
        },
        {
          "d": "2026-12-21",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 83,
          "t2": "Stetson",
          "s2": 76,
          "where": "DeLand, Fla."
        },
        {
          "d": "2026-12-21",
          "lv": "College",
          "t1": "Baylor",
          "s1": 83,
          "t2": "College of the Ozarks",
          "s2": 49,
          "where": "Foster Pavilion, Waco"
        },
        {
          "d": "2026-12-20",
          "lv": "College",
          "t1": "UMHB",
          "s1": 76,
          "t2": "Buena Vista",
          "s2": 60,
          "where": "Daytona Beach, Fla."
        },
        {
          "d": "2026-12-19",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 68,
          "t2": "FGCU",
          "s2": 99,
          "where": "Fort Myers, Fla."
        },
        {
          "d": "2026-12-19",
          "lv": "College",
          "t1": "Baylor",
          "s1": 79,
          "t2": "Washington",
          "s2": 70,
          "note": "Seattle Holiday Classic",
          "where": "Climate Pledge Arena, Seattle"
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Copperas Cove",
          "s1": 48,
          "t2": "Texas Lions Academy",
          "s2": 85,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "La Vega",
          "s1": 61,
          "t2": "Sherman",
          "s2": 37,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Lorena",
          "s1": 95,
          "t2": "Onalaska",
          "s2": 55,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Robinson",
          "s1": 79,
          "t2": "The Woodlands Cooper",
          "s2": 60,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Robinson",
          "s1": 71,
          "t2": "St. Paul (Shiner)",
          "s2": 61,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "China Spring",
          "s1": 59,
          "t2": "Cleburne",
          "s2": 57,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Temple",
          "s1": 49,
          "t2": "Everman",
          "s2": 71,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Gatesville",
          "s1": 78,
          "t2": "Brownwood",
          "s2": 65,
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Belton",
          "s1": 85,
          "t2": "Austin Bowie",
          "s2": 62,
          "note": "William Roberts Memorial Tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Chaparral",
          "s1": 75,
          "t2": "Coppell",
          "s2": 63,
          "note": "Holiday tournament; Chaparral 15-6",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Waco",
          "s1": 59,
          "t2": "Wakeland",
          "s2": 51,
          "note": "Holiday tournament; Waco 15-7",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Midway",
          "s1": 84,
          "t2": "Wakeland",
          "s2": 57,
          "note": "Holiday tournament; Midway 18-4",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Stephenville",
          "s1": 63,
          "t2": "Wall",
          "s2": 37,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Stephenville",
          "s1": 48,
          "t2": "Seminole",
          "s2": 39,
          "note": "Holiday tournament; Stephenville 18-2",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Lake Belton",
          "s1": 95,
          "t2": "Travis",
          "s2": 33,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Lake Belton",
          "s1": 48,
          "t2": "Dripping Springs",
          "s2": 47,
          "note": "Holiday tournament; Lake Belton 20-2",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Robinson",
          "s1": 68,
          "t2": "Covenant Classical",
          "s2": 80,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Lorena",
          "s1": 41,
          "t2": "Eastern Hills",
          "s2": 42,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Midway",
          "s1": 46,
          "t2": "Lufkin",
          "s2": 79,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Waco",
          "s1": 73,
          "t2": "Clear Lake",
          "s2": 80,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Temple",
          "s1": 82,
          "t2": "San Angelo Lake View",
          "s2": 77,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-28",
          "lv": "HS",
          "t1": "Waco",
          "s1": 65,
          "t2": "Temple",
          "s2": 60,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-28",
          "lv": "HS",
          "t1": "Salado",
          "s1": 65,
          "t2": "Godley",
          "s2": 49,
          "note": "Holiday tournament; Salado 16-3",
          "where": ""
        },
        {
          "d": "2026-12-22",
          "lv": "HS",
          "t1": "Chaparral",
          "s1": 52,
          "t2": "Copperas Cove",
          "s2": 21,
          "note": "District",
          "where": ""
        },
        {
          "d": "2026-12-22",
          "lv": "HS",
          "t1": "Harker Heights",
          "s1": 73,
          "t2": "Temple",
          "s2": 64,
          "note": "District",
          "where": "Harker Heights"
        },
        {
          "d": "2026-12-21",
          "lv": "HS",
          "t1": "Lorena",
          "s1": 71,
          "t2": "Clifton",
          "s2": 28,
          "note": "District",
          "where": "Clifton"
        },
        {
          "d": "2026-12-21",
          "lv": "HS",
          "t1": "Waco",
          "s1": 54,
          "t2": "Legacy Ranch",
          "s2": 51,
          "note": "District",
          "where": "Waco"
        },
        {
          "d": "2026-12-21",
          "lv": "HS",
          "t1": "Ellison",
          "s1": 52,
          "t2": "Shoemaker",
          "s2": 46,
          "note": "District; OT",
          "where": "Shoemaker"
        },
        {
          "d": "2026-12-21",
          "lv": "HS",
          "t1": "Belton",
          "s1": 72,
          "t2": "Killeen",
          "s2": 40,
          "note": "District",
          "where": ""
        },
        {
          "d": "2026-12-19",
          "lv": "HS",
          "t1": "Copperas Cove",
          "s1": 67,
          "t2": "Connally",
          "s2": 42,
          "note": "Holiday tournament",
          "where": ""
        }
      ],
      "up": [
        {
          "d": "2027-01-02",
          "lv": "College",
          "t1": "Baylor",
          "t2": "Kansas State",
          "time": "11 a.m.",
          "where": "Foster Pavilion, Waco",
          "note": "Big 12 opener"
        },
        {
          "d": "2027-01-02",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "North Florida",
          "time": "4 p.m.",
          "where": "EECU Center, Stephenville"
        },
        {
          "d": "2027-01-02",
          "lv": "HS",
          "t1": "Temple",
          "t2": "Lake Belton",
          "time": "1:30 p.m.",
          "where": "Temple"
        },
        {
          "d": "2027-01-02",
          "lv": "HS",
          "t1": "Chaparral",
          "t2": "Midway",
          "time": "1:30 p.m.",
          "where": "Chaparral"
        },
        {
          "d": "2027-01-02",
          "lv": "HS",
          "t1": "Harker Heights",
          "t2": "Bryan",
          "time": "1:30 p.m.",
          "where": "Bryan"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Harker Heights",
          "t2": "Chaparral",
          "time": "7 p.m.",
          "where": "Harker Heights"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Midway",
          "t2": "Copperas Cove",
          "time": "7 p.m.",
          "where": "Midway"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Ellison",
          "t2": "Killeen",
          "time": "6:45 p.m.",
          "where": "Ellison"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "University",
          "t2": "Waco",
          "time": "7 p.m.",
          "where": "University"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Stephenville",
          "t2": "Salado",
          "time": "7 p.m.",
          "where": "Stephenville"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Lake Belton",
          "t2": "Bryan",
          "time": "7 p.m.",
          "where": "Lake Belton"
        },
        {
          "d": "2027-01-06",
          "lv": "College",
          "t1": "Baylor",
          "t2": "Texas Tech",
          "time": "7 p.m.",
          "where": "United Supermarkets Arena, Lubbock"
        },
        {
          "d": "2027-01-06",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "Central Arkansas",
          "time": "7 p.m.",
          "where": "EECU Center, Stephenville",
          "note": "UAC opener"
        },
        {
          "d": "2027-01-08",
          "lv": "HS",
          "t1": "Temple",
          "t2": "Bryan",
          "time": "7 p.m.",
          "where": "Bryan",
          "note": "District"
        },
        {
          "d": "2027-01-09",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "Little Rock",
          "time": "",
          "where": "EECU Center, Stephenville",
          "note": "UAC; doubleheader with the women"
        }
      ]
    },
    {
      "k": "basketball-girls",
      "n": "Girls Basketball",
      "g": "Girls",
      "season": "November to March",
      "status": "season",
      "note": "District play is underway in high school. Baylor (13-2, 2-0 Big 12) beat Texas Tech 68-46 on Dec. 30 and plays at Colorado Jan. 2. High school scores come from MaxPreps pages updated by the schools.",
      "games": [
        {
          "d": "2026-12-31",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 63,
          "t2": "Jacksonville",
          "s2": 74,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "College",
          "t1": "Baylor",
          "s1": 68,
          "t2": "Texas Tech",
          "s2": 46,
          "note": "Big 12, Foster Pavilion; Baylor 13-2, 2-0",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "College",
          "t1": "UMHB",
          "s1": 51,
          "t2": "No. 17 Washington and Lee",
          "s2": 74,
          "where": "Marshall, Texas"
        },
        {
          "d": "2026-12-29",
          "lv": "College",
          "t1": "Tarleton State",
          "s1": 64,
          "t2": "North Florida",
          "s2": 58,
          "note": "OT; fifth straight win, Tarleton 9-4",
          "where": "UNF Arena, Jacksonville, Fla."
        },
        {
          "d": "2026-12-21",
          "lv": "College",
          "t1": "Baylor",
          "s1": 82,
          "t2": "Houston",
          "s2": 73,
          "note": "Big 12 opener",
          "where": "Fertitta Center, Houston"
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Robinson",
          "s1": 38,
          "t2": "San Saba",
          "s2": 43,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Salado",
          "s1": 44,
          "t2": "Bishop",
          "s2": 35,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "China Spring",
          "s1": 68,
          "t2": "Live Oak Classical",
          "s2": 33,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "China Spring",
          "s1": 52,
          "t2": "Ponder",
          "s2": 39,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Harker Heights",
          "s1": 40,
          "t2": "Glenn",
          "s2": 59,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Harker Heights",
          "s1": 48,
          "t2": "Austin Royals HomeSchool",
          "s2": 21,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Killeen",
          "s1": 35,
          "t2": "Shoemaker",
          "s2": 34,
          "note": "KISD Classic",
          "where": ""
        },
        {
          "d": "2026-12-30",
          "lv": "HS",
          "t1": "Killeen",
          "s1": 39,
          "t2": "Ellison",
          "s2": 33,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Salado",
          "s1": 28,
          "t2": "Hudson",
          "s2": 49,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Salado",
          "s1": 70,
          "t2": "West",
          "s2": 41,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Lorena",
          "s1": 52,
          "t2": "Jacksboro",
          "s2": 34,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "University",
          "s1": 40,
          "t2": "Robinson",
          "s2": 19,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Shoemaker",
          "s1": 43,
          "t2": "Episcopal",
          "s2": 41,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Temple",
          "s1": 45,
          "t2": "Belton",
          "s2": 25,
          "note": "M.T. Rice tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Lake Belton",
          "s1": 60,
          "t2": "Kingwood",
          "s2": 53,
          "note": "M.T. Rice tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Midway",
          "s1": 49,
          "t2": "Kingwood",
          "s2": 37,
          "note": "M.T. Rice tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "China Spring",
          "s1": 69,
          "t2": "First Baptist",
          "s2": 39,
          "note": "Holiday tournament; China Spring 19-2",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Chaparral",
          "s1": 70,
          "t2": "Leander",
          "s2": 20,
          "note": "Holiday tournament; Chaparral 18-3",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "Harker Heights",
          "s1": 41,
          "t2": "St. John XXIII",
          "s2": 55,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-29",
          "lv": "HS",
          "t1": "China Spring",
          "s1": 54,
          "t2": "Iowa Park",
          "s2": 29,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-28",
          "lv": "HS",
          "t1": "Salado",
          "s1": 44,
          "t2": "Buna",
          "s2": 48,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-28",
          "lv": "HS",
          "t1": "Belton",
          "s1": 46,
          "t2": "Lovejoy",
          "s2": 44,
          "note": "",
          "where": ""
        },
        {
          "d": "2026-12-28",
          "lv": "HS",
          "t1": "Harker Heights",
          "s1": 67,
          "t2": "Burnet",
          "s2": 34,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-28",
          "lv": "HS",
          "t1": "Copperas Cove",
          "s1": 45,
          "t2": "Pflugerville",
          "s2": 34,
          "note": "Holiday tournament",
          "where": ""
        },
        {
          "d": "2026-12-22",
          "lv": "HS",
          "t1": "Midway",
          "s1": 53,
          "t2": "Bryan",
          "s2": 38,
          "note": "District",
          "where": "Bryan"
        },
        {
          "d": "2026-12-22",
          "lv": "HS",
          "t1": "Temple",
          "s1": 40,
          "t2": "Harker Heights",
          "s2": 39,
          "note": "District",
          "where": "Temple"
        },
        {
          "d": "2026-12-22",
          "lv": "HS",
          "t1": "Chaparral",
          "s1": 62,
          "t2": "Copperas Cove",
          "s2": 26,
          "note": "District",
          "where": "Chaparral"
        },
        {
          "d": "2026-12-21",
          "lv": "HS",
          "t1": "China Spring",
          "s1": 47,
          "t2": "Glen Rose",
          "s2": 37,
          "where": "Glen Rose"
        },
        {
          "d": "2026-12-21",
          "lv": "HS",
          "t1": "Killeen",
          "s1": 41,
          "t2": "Belton",
          "s2": 30,
          "note": "District",
          "where": ""
        },
        {
          "d": "2026-12-21",
          "lv": "HS",
          "t1": "Shoemaker",
          "s1": 48,
          "t2": "Ellison",
          "s2": 16,
          "note": "District",
          "where": "Ellison"
        }
      ],
      "up": [
        {
          "d": "2027-01-02",
          "lv": "College",
          "t1": "Baylor",
          "t2": "Colorado",
          "time": "5 p.m.",
          "where": "CU Events Center, Boulder, Colo."
        },
        {
          "d": "2027-01-02",
          "lv": "HS",
          "t1": "Lake Belton",
          "t2": "Temple",
          "time": "1:30 p.m.",
          "where": "Lake Belton"
        },
        {
          "d": "2027-01-02",
          "lv": "HS",
          "t1": "Midway",
          "t2": "Chaparral",
          "time": "7 p.m.",
          "where": "Midway"
        },
        {
          "d": "2027-01-02",
          "lv": "HS",
          "t1": "Harker Heights",
          "t2": "Bryan",
          "time": "1:30 p.m.",
          "where": "Harker Heights"
        },
        {
          "d": "2027-01-03",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "Stetson",
          "time": "1 p.m.",
          "where": "EECU Center, Stephenville"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Chaparral",
          "t2": "Harker Heights",
          "time": "7 p.m.",
          "where": "Chaparral"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Copperas Cove",
          "t2": "Midway",
          "time": "7 p.m.",
          "where": "Copperas Cove"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Killeen",
          "t2": "Ellison",
          "time": "7 p.m.",
          "where": "Killeen"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "Shoemaker",
          "t2": "Legacy Ranch",
          "time": "7 p.m.",
          "where": "Shoemaker"
        },
        {
          "d": "2027-01-05",
          "lv": "HS",
          "t1": "China Spring",
          "t2": "Connally",
          "time": "6:30 p.m.",
          "where": "China Spring"
        },
        {
          "d": "2027-01-05",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "FGCU",
          "time": "7 p.m.",
          "where": "EECU Center, Stephenville"
        },
        {
          "d": "2027-01-06",
          "lv": "College",
          "t1": "Baylor",
          "t2": "BYU",
          "time": "7 p.m.",
          "where": "Foster Pavilion, Waco"
        },
        {
          "d": "2027-01-08",
          "lv": "HS",
          "t1": "China Spring",
          "t2": "Gatesville",
          "time": "6:15 p.m.",
          "where": "Gatesville",
          "note": ""
        },
        {
          "d": "2027-01-09",
          "lv": "College",
          "t1": "Baylor",
          "t2": "Kansas",
          "time": "7:30 p.m.",
          "where": "Allen Fieldhouse, Lawrence, Kan.",
          "note": "Big 12"
        },
        {
          "d": "2027-01-09",
          "lv": "College",
          "t1": "Tarleton State",
          "t2": "Eastern Kentucky",
          "time": "",
          "where": "EECU Center, Stephenville",
          "note": "UAC opener"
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
