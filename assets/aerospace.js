// "Aerospace and Space in the 254" guide. Powers https://254txinsider.com/aerospace/
// item: { id (permanent slug, also the #anchor; never change), n (name), city, county, kind ("Space" | "Aircraft" | "Parts & materials"),
//   where (address or site), what (one or two sentences, own words), facts: [[label, value, source name, source url]] (only numbers a record states; never estimate),
//   co (optional Top 254 Companies id), kw (search words, separated by |, used to match our stories, tracker items and incentive rows) }
// Stories, Coming to the 254 items and Incentive Tracker rows are matched automatically from kw. Add a company only when it has a real aerospace or space operation in the 254.
window.AEROSPACE = {
  updated: "2026-12-22",
  items: [
    {id:"spacex-mcgregor",n:"SpaceX Rocket Development Facility",city:"McGregor",county:"McLennan",kind:"Space",where:"West of McGregor, on the former Bluebonnet Ordnance Plant grounds",
     what:"SpaceX's rocket engine test site. Every Merlin engine for Falcon 9 and every Raptor engine for Starship is test-fired here before it flies, and the site also builds Raptor engines.",
     facts:[["Opened","2003 (SpaceX lease)","SpaceX McGregor (Wikipedia)","https://www.wikiwand.com/en/articles/SpaceX_McGregor"],["Site size","About 4,000 acres (2015)","SpaceX McGregor (Wikipedia)","https://www.wikiwand.com/en/articles/SpaceX_McGregor"]],
     co:"spacex-rocket-development-facility-mcgregor",kw:"spacex|space x|mcgregor rocket|raptor engine|starship"},
    {id:"l3harris-waco",n:"L3Harris Waco",city:"Waco",county:"McLennan",kind:"Aircraft",where:"TSTC Waco Airport",
     what:"One of L3Harris's largest aircraft modification centers. Crews modernize and maintain military aircraft, including C-130s for the Air Force and Coast Guard, the EC-130H Compass Call and the Navy's P-8A Poseidon.",
     facts:[["Employees","1,178 (Waco FY2024 financial report)","Waco principal employers","/largest-employers/"],["Hangar space","More than 1 million sq. ft.","L3Harris Texas fact sheet (July 2026)","https://www.l3harris.com/sites/default/files/2026-09/L3Harris-Texas-State-Fact-Sheet.pdf"]],
     co:"l3harris-waco",kw:"l3harris|l3 harris"},
    {id:"seah-superalloy-temple",n:"SeAH Superalloy Technologies",city:"Temple",county:"Bell",kind:"Parts & materials",where:"Temple Industrial Park",
     what:"A new plant making superalloys and metal powders, high-heat metals used in aerospace and energy equipment such as jet engines and turbines.",
     facts:[["Investment","$110 million","Texas Enterprise Fund award","/incentives/#seah-tef-temple"],["Jobs promised","100","Texas Enterprise Fund award","/incentives/#seah-tef-temple"]],
     co:"seah-superalloy-technologies-temple",kw:"seah"},
    {id:"marathonnorco-waco",n:"MarathonNorco Aerospace",city:"Waco",county:"McLennan",kind:"Parts & materials",where:"8301 Imperial Dr.",
     what:"Makes components for the aerospace industry at its Waco plant on Imperial Drive.",
     facts:[["Recent project","$2 million, 11,034 sq. ft. office addition (state filing, registered May 5, 2025)","TDLR filing TABS2025018181","https://www.tdlr.texas.gov/TABS/Search/Project/TABS2025018181"]],
     co:"marathonnorco-aerospace-waco",kw:"marathonnorco|marathon norco"},
    {id:"howmet-waco",n:"Howmet Fastening Systems",city:"Waco",county:"McLennan",kind:"Parts & materials",where:"8001 Imperial Dr.",
     what:"Howmet Aerospace's Waco Operations plant makes structural blind fasteners and lockbolts used to hold aircraft together.",
     facts:[["Products","Structural blind fasteners and lockbolts","Howmet Fastening Systems locations","https://howmet.com/howmet-fastening-systems/"]],
     co:"howmet-fastening-systems-waco",kw:"howmet"}
  ]
};
