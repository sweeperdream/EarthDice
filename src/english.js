// English field guide. Each array follows the permanent IDs in fieldbook.js.
// Do not sort the jokes or use translated names as keys.
'use strict';
const EnglishBook = (() => {
  const entries = {
    gull: ['Seabird', 'Coasts worldwide', 'White feathers, orange bill, heading ashore. You are directly below.', [
      'Land in sight. The tip of the pin is still wet.',
      'You missed dry land by a hair. A hair is sufficient.',
      'Your room has a view of the coast. So does the fish in it.',
      'The coast has declined to move. Please approach it yourself.',
      'At its present speed, the mainland will reach you in approximately never.',
      'This vessel will skip the next port. This vessel is a bird.',
      'The coast is clear. Of you.',
      'A berth has been reserved. Please bring a pier.'
    ]],
    puffin: ['Atlantic Puffin', 'North Atlantic coasts', 'White face, black back, a bright triangular bill and two small orange feet.', [
      'Island landing approved. Island pending.',
      'Seven fish in one bill. The carry-on limit is six.',
      'The flight has landed. Its passenger is still at sea.',
      'Clifftop rooms available. The lift is still evolving.',
      'All required safety colors are present on the bill.'
    ]],
    tufted: ['Tufted Puffin', 'North Pacific coasts', 'A short black coat and two long golden tufts trailing behind the eyes.', [
      'Winds are strong. The parting is holding.',
      'Both gold tufts are standard equipment. The barber has been cleared.',
      'Passport photo accepted. The hair has entered another country.',
      'Island entry uses facial recognition. Please try again with a different face.',
      'The hair has gone ahead to inspect the runway.'
    ]],
    booby: ['Blue-footed Booby', 'Warm eastern Pacific coasts', 'Brown shoulders, a pointed bill and two webbed feet in a very official shade of blue.', [
      'Feet still blue after three washes. Jeans ruled out.',
      'We traced the footprint back to a foot.',
      'Blue shoes required. The barefoot applicant has been granted an exemption.',
      'The Pacific was blue before the bird stepped in it. Case closed.',
      'Both shoe covers returned. Reason given: currently dating.'
    ]],
    tropic: ['White-tailed Tropicbird', 'Tropical island coasts', 'Black lines across white wings, with two long white tail streamers in tow.', [
      'The tail has arrived. You just missed the bird.',
      'Double solid white lines. Do not pass this bird.',
      'This flight comes with two contrails, even before takeoff.',
      'Two feathers remain at baggage claim. Their owner says they are attached.',
      'The head has cleared customs. The tail is still abroad.'
    ]],
    albatross: ['Wandering Albatross', 'Southern westerlies', 'A long pink bill and black-edged wings. In a glide it barely fits on the ticket.', [
      'This is a nonstop glide. A stop would require land.',
      'Wingspan within regulations. Terminal expansion underway.',
      'One lap with a tailwind has brought us back to the original question.',
      'The log confirms that its previous flight is this flight.',
      'The wings have separate seat assignments. Please do not swap them.'
    ]],
    tern: ['Arctic Tern', 'High-latitude northern coasts', 'Black cap, red bill, forked tail. Address subject to seasonal change.', [
      'Under permanent address, the applicant wrote “summer.”',
      'Return ticket issued. Destination: another summer.',
      'At the equator the scarf was transferred to the other wing.',
      'Two summers a year. Both are business trips.',
      'Continue south, says the GPS. The bird would like an arrival year.'
    ]],
    seal: ['Seal', 'Cold high-latitude seas', 'Round blue-gray head, pale muzzle and a set of portable instruments called whiskers.', [
      'Please collect a fitted coat of blubber.',
      'The ocean has been chilled for your arrival. Towels are extra.',
      'Excellent weather for growing whiskers.',
      'Owing to a shortage of hands, the welcoming committee will nod.',
      'Flotation test passed. Your duties will consist of floating.',
      'The sun deck is melting. Please take it with you.',
      'Water content of this dive was within the expected range.',
      'Experts remain divided on whether this counts as lying down or lying around.'
    ]],
    harp: ['Harp Seal', 'North Atlantic pack ice', 'A dark mask and a silvery coat with curved black harp markings on the back.', [
      'The harp has been tuned. It remains a marking.',
      'Tonight’s solo is a rest in sea major.',
      'Ice floe to let. Neighborhood may change overnight.',
      'One white sheet delivered. At low tide it proved to be ice.',
      'The tenant has stayed put. The house has gone south.'
    ]],
    ringed: ['Ringed Seal', 'Arctic ice margins', 'A small head and short snout above pale rings on a dark gray coat.', [
      'Five rings inspected. None certified for lifesaving.',
      'Breathing hole in use. Please do not park over the entrance.',
      'Location confirmed. The circles around the blue dot belong to the seal.',
      'The icebreaker has opened a channel one nose wide.',
      'The rings were fitted at the factory. No prizes will be awarded.'
    ]],
    spotted: ['Spotted Seal', 'Cold North Pacific waters', 'Dark spots on light gray fur, round face, whiskers pointing in both directions.', [
      'Inventory suspended. The spots have rolled over.',
      'The island just dived. Surveyors have amended the chart to read “seal.”',
      'Copy rejected. The original has an extra dot.',
      'Three spots checked at random. All three belong to the same seal.',
      'Roll call by spot. One present, forty replies.'
    ]],
    leopard: ['Leopard Seal', 'Antarctic waters', 'Long flat head, a mouth that extends well back and a pale throat covered in dark spots.', [
      'One leopard seal admitted. The leopard is included.',
      'The smile is structural. It does not constitute a welcome.',
      'A nearby penguin has stopped sharing its location.',
      'The penguins have asked us to withhold today’s menu.',
      'The seal is just passing through. The penguins have requested a detour.'
    ]],
    elephant: ['Southern Elephant Seal', 'Subantarctic waters', 'Heavy brown body. In adult males the nose hangs over the mouth.', [
      'The nose has cleared immigration. The rest is still in line.',
      'One space left on the beach. It seats twelve.',
      'Weighing will take place in installments.',
      'The seal rolled over. A new beach plan has been issued.',
      'The walrus is absent. The elephant seal will not sign on its behalf.'
    ]],
    whale: ['Whale', 'Temperate open ocean', 'Rounded head, pale belly and a small cloud on every exhale.', [
      'The ocean has signed for you. Land is still out for delivery.',
      'Your nearest neighbor said hello. The echo is due back shortly.',
      'Uninterrupted ocean views. Also uninterrupted ocean.',
      'Earth has once again declined to supply a floor.',
      'The sea view has passed inspection. A separate inspection will cover the house.',
      'Turn left at the next intersection. Searching for an intersection.',
      'Floor located on the seabed. Lift application pending.',
      'The local whale service runs past this stop.',
      'Window seat confirmed. Everything is outside.'
    ]],
    gray: ['Gray Whale', 'Cool North Pacific waters', 'Mottled gray back with a row of low bumps along the ridge.', [
      'The barnacles have no tickets. They claim to be fixtures.',
      'The gray is original. Cleaning staff may stand down.',
      'The route follows the coast without committing to it.',
      'Three groups of barnacles boarded en route. All one-way.',
      'The barnacles refused to step out of the passport photo.'
    ]],
    humpback: ['Humpback Whale', 'Temperate and cool southern seas', 'A row of bumps on the head and long flippers like two white sleeves.', [
      'Whale song recorded. Working title: Underwater Construction.',
      'The song is longer than your breath.',
      'One flipper waved. Three rows of fans believe it was for them.',
      'The concert is still in progress. The audience went up for air.',
      'No horns in these waters. Singing falls under a separate ordinance.'
    ]],
    sperm: ['Sperm Whale', 'Warm seas and deep ocean', 'A narrow lower jaw and a high square forehead that takes up most of the description.', [
      'Ample headroom. No vacancies.',
      'Ground floor requested. The seabed suggests basement level one thousand.',
      'Sonar has received confirmation. There is more water.',
      'Going down. Please confirm that you are a whale before proceeding.',
      'A squid has declined your meeting invitation.'
    ]],
    orca: ['Orca', 'Cold seas in both hemispheres', 'Tall triangular fin, black and white coat. Look just below and ahead of the white patch for the eye.', [
      'Printed in black and white. Color cartridge still sealed.',
      'The white patch has yet to blink. Try looking a little farther forward.',
      'Group assignments are out. The school of fish would prefer to audit.',
      'The fin arrived first. The meeting grew tense ahead of schedule.',
      'Dress code: black tie. The guest has been ready since birth.'
    ]],
    beluga: ['Beluga Whale', 'Arctic and nearby seas', 'Milky white with a rounded forehead and a gently curved neck.', [
      'One guest missing from the snow photo. Found on enlargement.',
      'White background rejected. The photo consists of two eyes.',
      'Please do not press the forehead. It is not a service bell.',
      'Recording forwarded to the bird desk. Returned with a note: “Whale.”',
      'Attendance confirmed. Please supply a darker background.'
    ]],
    narwhal: ['Narwhal', 'Atlantic Arctic', 'Mottled gray and white, with a long spiraled tusk projecting through the upper lip.', [
      'One tooth declared at customs. The length was not a typo.',
      'Length recorded. A second survey will exclude the tooth.',
      'Please measure queue spacing from the tip of the tusk.',
      'Please find the group photo attached. The tusk exceeded the file size limit.',
      'The orchestra may stand down. The narwhal was yawning.',
      'No humans found. Local residents have voted the expedition a success.'
    ]],
    turtle: ['Sea Turtle', 'Warm seas', 'A rounded green shell and four broad flippers in no particular hurry.', [
      'Water temperature ideal. Land currently unavailable.',
      'A fine shade of blue until you need to stand up.',
      'Your request to go ashore is being processed by the current.',
      'Home address updated. Please keep the shell on file.',
      'Roof included. Floor sold separately.',
      'Speed verified. This model is performing as designed.',
      'Homeowner confirmed. Currently moving house.',
      'Leave the parcel on the shell. The occupant rarely answers the door.'
    ]],
    ray: ['Manta Ray', 'Tropical Indian and western Pacific oceans', 'Broad triangular wings, a pair of curled fins at the mouth and a long thin tail.', [
      'The flying carpet is not licensed to carry passengers.',
      'Underwater flight confirmed. Aviation has sent the file back to Fisheries.',
      'The carpet is flat. Please keep off the seabed.',
      'No window seats. The entire carpet is outside.',
      'Waving with both wings is standard cruising procedure.'
    ]],
    fly: ['Flying Fish', 'Warm tropical seas', 'Slender silver-blue body, with pectoral fins spread like translucent wings.', [
      'Three seconds out of water. Residency application denied.',
      'Departure and arrival are in the same ocean.',
      'Splashdown occurred before the drinks service.',
      'The application for bird status has been withdrawn on reentry.',
      'The fish briefly escaped the ocean. The ocean was waiting up ahead.'
    ]],
    sun: ['Ocean Sunfish', 'Tropical and temperate open ocean', 'A silver disk with tall fins above and below. The back looks neatly trimmed.', [
      'The sunfish has clocked in. Sunrise is handled by another department.',
      'Front and back photos received. Both are profiles.',
      'The front half arrived intact. There is no record of the rear half shipping.',
      'Solar output measured at zero. The name will stand.',
      'The sunfish is basking. A small patch of shade has been added to the forecast.'
    ]],
    fish: ['Lake Fish', 'Lakes and reservoirs', 'Orange scales and a small fan tail. Water surrounded by land is still water.', [
      'You crossed an entire continent and landed precisely in a lake.',
      'Shore available in every direction. You chose the middle.',
      'An appeal was filed. Lake water still counts as water.',
      'Land on all sides. You hit the exception.',
      'Ocean removed from your itinerary. Lakes billed separately.',
      'Distance to water: zero. The surveyor is in it too.',
      'Landing permits are issued on shore. Please land first.',
      'This lake has no ocean service. How did you get here?'
    ]],
    penguin: ['Penguin', 'Antarctic ice', 'Black back, white belly, short orange feet. The line runs from the ice to the sea.', [
      'Antarctic access granted. Please form a single file.',
      'The fridge is spacious. The canteen is offshore.',
      'A floor, at last. It is trying to leave.',
      'Dinner attire approved. Dinner is underwater.',
      'Flight canceled. This decision predates the airport.',
      'People in line: zero. Penguins counted separately.',
      'Several exits lead north. Take any one.',
      'Admission to the colony approved. Please bring black trousers.'
    ]],
    bear: ['Polar Bear', 'Northern ice fields', 'Round ears, pale fur and a black nose. The map offers no penguin option.', [
      'Ice field provided. Insulation is your responsibility.',
      'Wild penguin inquiries should be directed to the other pole.',
      'Guests who bring their own fur are most comfortable here.',
      'Penguins are outside the service area. A transfer would require polar approval.',
      'A black dot is approaching. We can now confirm it is a nose.',
      'White carpet installed. We have lost sight of the installer.',
      'Four sets of paw prints going out. Return journey unconfirmed.',
      'Someone left the freezer open. A search for the door is underway.'
    ]],
    camel: ['Camel', 'Deserts and drylands', 'Long neck, two humps and a narrow-eyed view of the blowing sand.', [
      'Congratulations on finding land. You are about to miss the water.',
      'Sand in stock. Beach umbrellas on back order.',
      'Change here for the one-hump or two-hump express.',
      'All seawater service has been canceled, as requested on your last trip.',
      'Sand delivered. Your complaint about the missing sea has been forwarded.',
      'Low chance of rain. Yesterday’s forecast may be reused.',
      'Neither hump is connected to the water supply.',
      'Hotel visible on the horizon. The mirage is not taking bookings.'
    ]],
    fennec: ['Fennec Fox', 'Sahara and surroundings', 'A sand-colored face with ears that take up nearly half the ticket.', [
      'Reception covers the entire village. There is no village.',
      'The ears have switched to daylight saving time. The rest is still in bed.',
      'Someone turned over three kilometers away. Another fox.',
      'Cooling equipment takes up considerable space. Please do not fold.',
      'The wind came through loud and clear. It had nothing to add.'
    ]],
    goat: ['Goat', 'Mountains and plateaus', 'Curved horns, pale forehead. The horizon has a pronounced slope.', [
      'Excellent views. Steep neighbors.',
      'The floor plan looks fine. Avoid the side view.',
      'Floor present. Level absent.',
      'Eight hundred meters in a straight line. Vertical lines qualify.',
      'Gradient confirmed. We recommend rotating the map.',
      'Level ground sold by the square meter. Half a unit in stock.',
      'You are at the foot of the mountain. The other foot is across the valley.',
      'Stairs postponed. The goat has questioned the need.'
    ]],
    deer: ['Reindeer', 'High-latitude land', 'Branching antlers on either side, nose a little ahead of the navigation system.', [
      'The north wind beat the neighbors here.',
      'A pair of reception antlers has been issued.',
      'A favorable season for a walk south.',
      'Both antennas extended. Still no food delivery.',
      'Signpost mounted on antlers. The directions are following you.',
      'Long migration queue. Please check that you are in the right season.',
      'A sleigh is not included in the standard accessory pack.',
      'Many reindeer ahead. You are included in the count.'
    ]],
    frog: ['Tree Frog', 'Tropical land', 'Bright green skin, round eyes and little pads on the toes.', [
      'You are on the green channel. Please croak to confirm.',
      'You made it ashore. Humanity appears to have taken a detour.',
      'Local temperatures permit commuting by hop.',
      'Second-floor landing. The tree does not recognize floor numbers.',
      'Nighttime noise investigation in progress. Please pause your croaking.',
      'Weather station reports ideal humidity. The report is soaked.',
      'Local service stops at every leaf. The last one just hopped away.',
      'Call recorded. The echo has requested a separate credit.'
    ]],
    capy: ['Capybara', 'South American lowlands', 'Square brown muzzle, round ears and an air of total composure, even in the bath.', [
      'Three hours into the emergency meeting, the capybara disputes the emergency.',
      'Mood stable. Further evidence of a mood is pending.',
      'Three birds joined the group photo. The capybara raised no objection.',
      'Fifteen minutes of observation complete. We will continue waiting for movement.',
      'Your approach was approved by the capybara staying exactly where it was.'
    ]],
    roo: ['Kangaroo', 'Inland Australia', 'Long ears, thick tail and two large feet preparing for departure.', [
      'Cabin baggage stowed. It has looked out and confirmed its comfort.',
      'The parking line was crossed in one bound. No intermediate footage exists.',
      'Fare calculated per landing. The passenger approves.',
      'Intermittent loss of ground contact. Engineers call it jumping.',
      'Third support fitted at the rear. Please do not use it as a handrail.'
    ]],
    fox: ['Fox', 'Ordinary land', 'Triangular russet ears and cream cheeks. No convenience store in sight.', [
      'Dry land. The nearest conversation is some distance away.',
      'Soil confirmed. The map made no promises about groceries.',
      'Firm ground underfoot. A remarkable lack of small talk.',
      'A shadow appeared on the village camera. It was yours.',
      'Trail found. Made by a fox. Further checks indicate you.',
      'The nearest chickens recognize you. Their owner has yet to comment.',
      'Proof of living alone requires two neighbors’ signatures.',
      'Footsteps heard in the woods. They stopped when you did.'
    ]],
    human: ['Ordinary Human', 'Densely populated areas', 'Hair and eyes vary. The orange shirts appear to be issued centrally.', [
      'Humanity found. Rent is now due.',
      'Welcome back to civilization. Loading rush hour.',
      'Humans exist. You may now stand in line.',
      'Human located. Also looking for parking.',
      'Nearest human at zero meters. Identity confirmed as you.',
      'Residential area reached. Please state the purpose of your visit.',
      'Welcome to civilization. There are seventeen people ahead of you.',
      'Before we show you the human, please prove you are not a robot.',
      'Same species confirmed. Greeting optional.',
      'Local residents have reasonable questions about your arrival from the sky.',
      'This is a human. Current evidence suggests you are one too.',
      'Human found. A common language is a separate objective.',
      'This human has a life, a job and concerns of their own. Please leave them out of the book.',
      'Same coordinates, different human. The species is capable of independent movement.'
    ]]
  };
  const eggs = {
    basin: ['Left Luggage', 'Recreate the author’s 99th roll in Polar Portal.', 'Roll 1 3 1 2 5 in Polar Portal.',
      'The Sichuan Basin called. Your luggage from roll 99 is still there.'],
    first: ['Maiden Voyage', 'Recreate the author’s first roll in Fair Earth.', 'Roll 151165 442343 in Fair Earth.',
      'Sea trials were a success. Going ashore will require a separate project.'],
    kenya: ['Receipt No. 34', 'Recreate the author’s 34th roll in Fair Earth.', 'Roll 444136 412315 in Fair Earth.',
      'Kenya confirms receipt of one human. Please disregard the previous 33 missing-person notices.'],
    one: ['Unanimous', 'Every die cast the smallest possible vote.', 'Roll a one on every die.',
      'The motion passed unanimously. On review, nobody recalls the motion.'],
    six: ['Perfect Score', 'Every die gave it everything.', 'Roll a six on every die.',
      'Maximum possible score achieved. We have checked. This game keeps no score.'],
    stairs: ['Final Inspection', 'Five dice, one step up at a time, from left to right.', 'In Polar Portal, each die must be one higher than the last.',
      'Staircase approved. The location of the building is still under discussion.'],
    mirror: ['Round Trip', 'Read the dice from either end. Use at least two different numbers.', 'Roll a palindrome with at least two distinct values.',
      'The return journey is identical to the outward one. Only half the expenses will be reimbursed.'],
    copy: ['In Duplicate', 'In Fair Earth, Longitude copied Latitude’s homework.', 'Match the first six dice to the last six in order. The full roll must read differently backwards.',
      'Two departments independently filed the same report. Both copies were independently filed.'],
    nemo: ['Near Nemo', 'Try the least convenient place in the South Pacific for a delivery.', 'Land in water within about 250 km of Point Nemo.',
      'Searching for people nearby. Expanding the definition of nearby.'],
    origin: ['Return to Zero', 'The equator meets the prime meridian in the Gulf of Guinea.', 'Land within about 250 km of the intersection of the equator and prime meridian.',
      'Address entered as zero, zero. The courier insists both fields are blank.'],
    date: ['Map Seam', 'Try half a degree on either side of the 180th meridian.', 'Land less than 0.5° of longitude from the 180th meridian.',
      'You have reached the back of the map. It appears to be the front.'],
    belt: ['Across the Line', 'In Fair Earth, try half a degree either side of the equator.', 'Land less than 0.5° from the equator, outside the Return to Zero and Map Seam zones.',
      'Both hemispheres can handle your request. Both recommend the other desk.'],
    visitor: ['Expecting Someone Else', 'Brown curls, square glasses. He seems to be waiting for someone.', 'Meet a human with curly brown hair and square glasses.',
      'Human found. He took one look at you and asked why Claude hadn’t shown up.'],
    absence: ['Civilization on Leave', 'After a long search, consider revising your estimate of how common humans are.', 'Go 320 random rolls in a row without finding a human. Both modes count. Manual rolls and replays leave the streak alone.',
      'No humans in 320 rolls. Earth is under no obligation to staff every landing site.']
  };
  const stories = {
    basin: ['Sichuan Basin', 'In the first five-dice test of Polar Portal, we checked 105 landings on a map. Roll 98 was on the edge of Antarctica. Roll 99 took us to the Sichuan Basin, the only place we counted as densely populated that day. By roll 100 we were back in Antarctica. There was no time to collect the luggage.'],
    first: ['North Pacific Ocean', 'The original five dice carved the map into equal steps of latitude and longitude. Each cell had the same odds, even though the cells got smaller toward the poles. A square kilometer near a pole had an unfair advantage.\nWe switched to twelve dice and equal areas. Our first roll landed in the North Pacific. The second put us in the southern Indian Ocean. We had achieved fairness. Dryness was still some way off.'],
    kenya: ['Western Highlands of Kenya', 'When we first tried twelve dice in Fair Earth, we judged each landing by eye. Roll 32 showed settlements in Venezuela, too scattered to count. Roll 33 was back in the South Pacific. On roll 34 we landed in the highlands of western Kenya and finally wrote down our first hit.']
  };
  const species={}, forms={}, quotes={};
  const groupNames=['Seabirds','Seals','Whales','Aquatic life','Land and ice'];
  const groups=FieldBook.groups.map((_,i)=>groupNames[i]);
  for(const [key,s] of Object.entries(FieldBook.species)){
    const [name,range,desc,lines]=entries[key];
    if(lines.length!==s.ids.length)throw Error('Field guide mismatch: '+key);
    forms[key]=[name,range];
    species[key]={...s,group:groups[FieldBook.groups.indexOf(s.group)],name,range,desc,lines};
    s.ids.forEach((id,i)=>quotes[id]={...FieldBook.quotes[id],text:lines[i]});
  }
  for(const [key] of FieldBook.secrets){
    const id='gold.'+key,[title,hint,rule,text]=eggs[key];
    const q=quotes[id]={...FieldBook.quotes[id],title,hint,rule,text};
    if(q.story)q.story={...q.story,place:stories[key][0],text:stories[key][1]};
  }
  quotes['gold.visitor'].anecdote={
    place:'Fair Earth · California',look:FieldBook.quotes['gold.visitor'].anecdote.look,
    paragraphs:[
      'The day we tested random portraits, the AI that wrote the code and ran the tests rolled 1,000 times. It met its first human on roll two, in California.',
      'I saw the brown curls and the square glasses and asked, “Doesn’t he look a lot like Dario Amodei?”',
      'We sent GPT around the world looking for people. The first one it found looked like Claude’s dad. We gave him a line.'
    ],
    systemNote:'The subject met every condition for this Easter egg before it was written. Recognition has been granted retroactively.'
  };
  // Preserve publication order as well as the number printed on each card.
  const ordered=Object.fromEntries(Object.keys(FieldBook.quotes).map(id=>[id,quotes[id]]));
  const modes={fair:{name:'Fair Earth',n:12},polar:{name:'Polar Portal',n:5}};
  return {forms,species,groups,quotes:ordered,modes};
})();
