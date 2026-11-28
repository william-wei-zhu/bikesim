<!--
Before posting, William to check:
1. (Done) Motivation is filled in from your own words.
2. Fill [PLACEHOLDER: what you've spent so far] in "How it's built" (Google Maps and Higgsfield), or delete that sentence.
3. Refresh the usage numbers on posting day (PostHog project 648100, unique people), and recompute the percentages. They include your own devices and test runs. Only 1 person has a ride_finished event: rides are real time (a 7 km Street View ride takes about 23 minutes at 1x), and the event may only fire on a natural finish.
4. Lesson 4 credits "a rider in Minneapolis". Add their first name if they are a friend and happy to be named.
5. Lesson 4: confirm "hundreds" of test trips, or change the number.
Images: all five are from the live site (bikesim.org) on 2026-11-27: the Georgetown to Union Station example trip in DC.
-->

# Lessons from building BikeSim

![The first screen: every street in the city nearest you, colored from calm to hostile](images/01-home.jpg)

Google Maps can tell you a bike trip takes 22 minutes, but it can't tell you that block 3 is a six-lane road with no bike lane. BikeSim can. You pick a trip in one of 13 US cities, it colors every block from calm to hostile, and then you ride the whole trip through real Street View photos before you leave home.

Try it at [bikesim.org](https://bikesim.org). Here is what I learned building it.

## Why I built it

I love biking in DC, but busy roads stress me out, so I usually stick to trails or piece together quiet streets myself. That takes real work, because a map shows you a blue line and nothing about what riding it will feel like.

In October I joined the Civic Tech DC hackathon. Another Civic Tech DC project, RideScore DC, had already rated every block in Washington on a standard scale called Level of Traffic Stress, which runs from 1 (calm enough for a child) to 4 (a road only confident riders will take). I spent three days building RideSim DC on top of that data, and two days after the hackathon I renamed it BikeSim and opened it in 13 cities, from Seattle to Austin.

## How it works

You click a start and an end, and BikeSim draws two routes: the lowest-stress one and the shortest. Every block is colored by stress, and any hostile stretches you can't avoid are listed beside the map. When you press **Start the ride**, you're on the street, with Street View photos around you, a 3D cyclist in front of you, and a meter showing how stressful each block is as you pass it.

![A trip from Georgetown to Union Station: the lowest-stress route, colored by stress, with the hostile stretches listed](images/02-trip.jpg)

## Lesson 1: Focus means saying no to good ideas

The first version, which I finished on October 1, did four things. Explore showed the stress map, Islands showed neighborhoods you can't leave by bike without crossing a busy road, Build let you add a protected bike lane and watch those neighborhoods connect, and Ride let you ride a trip. You also had to pick one of three kinds of rider before starting.

None of these were bad ideas. Islands showed something real about how busy roads cut neighborhoods off, and Build turned that into a tool a planner could use. But when I looked at the whole thing that evening, I could see four products sharing one screen, with the one that made BikeSim different buried among the others. Stress maps and bike-lane planners already exist, while riding your trip through real street photos before you go doesn't. Yet a first-time visitor had to choose a mode and a kind of rider before anything happened, and might never reach Ride at all. Every feature I added made the one that mattered harder to find.

Steve Jobs explained this well at Apple's developer conference in 1997: "People think focus means saying yes to the thing you've got to focus on. But that's not what it means at all. It means saying no to the hundred other good ideas that there are." Cutting a bad feature is easy, because nobody misses it. Cutting a good one hurts, and that is why it matters, since every feature you keep takes a little attention away from the one that counts, both from your users and from you.

So that evening I cut every mode except Ride, with a note to myself that "the highlight is simulation; less is more." The cut changed how I spent my time as much as what people saw. With two days left before the hackathon, every hour on Islands or Build would have been an hour not spent on the ride, and the next day went almost entirely into making Street View feel smooth: loading the next photos ahead of the rider, fading between them so the screen never flashes, and placing the 3D cyclist so it stays on the road when you look around.

Focus also gave me one question to judge every later change by: does it make the ride feel more real? The 3D city, the walls, the red glow and the stats row all failed that test, so they went too:

- **Google's photorealistic 3D city** looked impressive, but it was a second 3D view competing with Street View, so now there is just one way to ride.
- **3D walls along busy streets** made the city look fenced off, which is the opposite of what I wanted people to feel. Streets are now flat lines colored by stress.
- **A red glow at the edge of the screen** on hostile streets felt like taking damage in a shooter game. I wrote "this is not Counter-Strike" and took it out, because I want people to feel informed, not under attack.
- **A row of distance, time and hostile stats** repeated what the colored route already showed.

Jobs also said that "simple can be harder than complex: you have to work hard to get your thinking clean to make it simple." That was true here. It took two days of cutting to get to something that fits in one sentence, and that sentence became the pitch: ride your trip before you ride it.

## Lesson 2: The first screen is the product

Every screen between a visitor and the magic loses people, so BikeSim has no landing page. When you open it, you are already looking at the stress map of the city nearest you.

One click sets your start, and then the map walks you through three numbered steps: 1 · Start, 2 · End, 3 · Ride. **Start the ride** is the only green button on the site, and it gently pulses until you press it. My test was that my mom should know what to press without asking.

Small details mattered more than I expected. The map first opened rotated, and new visitors couldn't tell which way they were facing, so now it always opens with north up. On phones the cyclist filled only 5% of the screen and looked like a speck, so I moved the camera closer until it filled 16%.

![Riding up Wisconsin Avenue in Georgetown. The red ring under the cyclist means this block is hostile](images/03-street-view-ride.jpg)

## Lesson 3: Your default route is your opinion

At the hackathon, Shortest was the default on purpose: you rode your usual route, saw how hostile it was, and then got offered the calm one. It made a great demo.

Two days later I reversed it. A demo needs contrast, but a product needs to give people what they came for, and people come to BikeSim for the calm way. Lowest stress is now the default, and the finish card tells you what you skipped: "The shortest route is 5.2 km (about 21 min) but has 4.8 km more hostile riding. You avoided it."

![The finish card: the shortest route would have had 4.8 km more hostile riding](images/04-finish-card.jpg)

## Lesson 4: Your test trips are not your riders' trips

I tested hundreds of trips, and a rider in Minneapolis found something I'd missed in just one. They reported that the lowest-stress route skipped the Midtown Greenway, a car-free bike trail. When I checked a trip from Uptown, the route took 31st Street, a level-3 street one block from the trail. The trail was in the data, so the problem was my routing: it only penalized the worst streets (level 4), which meant a car-free trail and a fairly busy street counted the same.

Now trails count as calmer than any street. I also found trail ramps that stopped a few meters short of the street, so the router couldn't get onto the trail at all. After fixing those, I rebuilt the data for all 12 cities that use OpenStreetMap (DC uses RideScore's own data). On nine test trips, the calm routes dropped almost every level-3 street, added no level-4 streets, and got between 0% and 23% longer.

You might wonder how accurate the scores are outside DC. In those cities BikeSim rates each block from OpenStreetMap using published criteria (Furth, Mekuria and Nixon, 2017), or uses the city's own stress map where one exists, as in Chicago, Boston and Philadelphia. To check the method, I ran it on DC, where RideScore has official ratings, and for 85% of street length my estimate either matched or was one level off.

## The first seven weeks

From launch on October 5 to November 27 (unique people):

- 376 opened BikeSim.
- 52 planned a route (14%).
- 36 started a ride (69% of those who planned one), in 8 cities. DC had the most, with 21.

Once people plan a route, most of them ride it, so the ride itself works. The leak is earlier: about 6 in 7 visitors look at the map and leave without setting a start, and that first click is what I'm working on next.

## How it's built

Claude Code wrote the code with me, using Next.js and MapLibre. The ride shows Google Street View photos with a 3D cyclist drawn on top in three.js, and the cyclist stays on the road when you drag to look around. Google charges per ride rather than per kilometer, at three photo loads a ride, which works out to about 4 cents after the first 5,000 free loads each month (roughly 1,600 rides). [PLACEHOLDER: what you've spent so far.] I used GPT Image 2.5 on Higgsfield to make the logo and a landmark icon for each city, such as the Capitol for DC and the Space Needle for Seattle.

![On a phone: the route is ready, and the next step is right there](images/05-phone.jpg)

Ride your commute at [bikesim.org](https://bikesim.org), and then tell me which block surprised you and which city should be next.
