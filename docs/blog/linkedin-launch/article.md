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

Google Maps can tell you a bike trip takes 22 minutes. It can't tell you that block 3 is a six-lane road with no bike lane.

BikeSim can. Pick a trip in one of 13 US cities, and it colors every block from calm to hostile. Then you ride the whole trip from a cyclist's eye view, through real Street View photos, before you leave home.

Try it at [bikesim.org](https://bikesim.org). Here is what I learned building it.

## Why I built it

I love biking in DC, but busy roads stress me out. So I stick to trails, or I piece together quiet streets myself. That takes real work, because a map shows a blue line and nothing about what riding it feels like.

In October I joined the Civic Tech DC hackathon. Another Civic Tech DC project, RideScore DC, had already rated every block in Washington on a standard scale called Level of Traffic Stress: 1 is calm enough for a child, 4 is a road only confident riders will take. In three days I built RideSim DC on top of that data. Two days after the hackathon I renamed it BikeSim and opened it in 13 cities, from Seattle to Austin.

## How it works

Click a start and an end. BikeSim draws two routes, the lowest-stress one and the shortest. Every block is colored by stress, and the hostile stretches you can't avoid are listed. Press **Start the ride** and you're on the street: Street View photos, a 3D cyclist in front of you, and a meter that shows the stress of each block as you pass it.

![A trip from Georgetown to Union Station: the lowest-stress route, colored by stress, with the hostile stretches listed](images/02-trip.jpg)

## Lesson 1: Focus means saying no to good ideas

The first version, on October 1, did four things. Explore showed the stress map. Islands showed neighborhoods you can't leave by bike without crossing a busy road. Build let you add a protected bike lane and watch those neighborhoods connect. Ride let you ride a trip. You also picked one of three kinds of rider.

Steve Jobs said focus means saying no to the hundred other good ideas, not just the bad ones. These were good ideas. But every feature I added made the one that mattered harder to find. Stress maps and bike-lane planners already exist. Riding your trip through real street photos before you go doesn't. So I kept only that, and judged every later change by one question: does it make the ride feel more real? The 3D city, the walls, the red glow and the stats row all failed that test.

That evening I cut every mode except Ride. My note was: "the highlight is simulation; less is more." The rest went the next day:

- **Google's photorealistic 3D city.** It looked impressive, but it was a second 3D view competing with Street View. Now there is one way to ride.
- **3D walls along busy streets.** They made the city look fenced off, which is the opposite of the message. Streets are now flat lines colored by stress.
- **A red glow at the edge of the screen on hostile streets.** It felt like taking damage in a shooter game. I want people to feel informed, not under attack. (My note: "this is not Counter-Strike.")
- **A row of distance, time and hostile stats.** The colored route already said it.

What was left fits in one sentence, and that sentence became the pitch.

## Lesson 2: The first screen is the product

Every screen between a visitor and the magic loses people. So BikeSim has no landing page. You open it and you are already looking at the stress map of the city nearest you.

One click sets your start. Then the map walks you through three numbered steps: 1 · Start, 2 · End, 3 · Ride. **Start the ride** is the only green button on the site, and it gently pulses until you press it. My test: my mom should know what to press without asking.

Small details mattered more than I expected. The map first opened rotated, and new visitors couldn't tell which way they were facing, so now north is up. On phones the cyclist filled 5% of the screen and looked like a speck. Moving the camera closer brought it to 16%.

![Riding up Wisconsin Avenue in Georgetown. The red ring under the cyclist means this block is hostile](images/03-street-view-ride.jpg)

## Lesson 3: Your default route is your opinion

At the hackathon, Shortest was the default on purpose. You rode your usual route, saw how hostile it was, and then got offered the calm one. It made a great demo.

Two days later I reversed it. A demo needs contrast. A product needs to give people what they came for, and people come to BikeSim for the calm way. So Lowest stress is now the default, and the finish card shows what you skipped: "The shortest route is 5.2 km (about 21 min) but has 4.8 km more hostile riding. You avoided it."

![The finish card: the shortest route would have had 4.8 km more hostile riding](images/04-finish-card.jpg)

## Lesson 4: Your test trips are not your riders' trips

I tested hundreds of trips. A rider in Minneapolis found what I missed in one.

They reported that the lowest-stress route skipped the Midtown Greenway, a car-free bike trail. I checked a trip from Uptown: the route took 31st Street, a level-3 street one block from the trail. The trail was in the data. The problem was my routing. It only penalized the worst streets (level 4), so a car-free trail and a fairly busy street counted the same.

Now trails count as calmer than any street. Some trail ramps also stopped a few meters short of the street, so the router couldn't get onto the trail. I fixed those and rebuilt the data for all 12 cities that use OpenStreetMap (DC uses RideScore's data). On nine test trips, the calm routes dropped almost every level-3 street, added no level-4 streets, and got 0% to 23% longer.

How accurate are the scores outside DC? There, BikeSim rates each block from OpenStreetMap using published criteria (Furth, Mekuria and Nixon, 2017), or uses the city's own stress map where one exists (Chicago, Boston, Philadelphia). I checked my method in DC, where RideScore has official ratings. For 85% of street length, my estimate matched exactly or was one level off.

## The first seven weeks

From launch on October 5 to November 27 (unique people):

- 376 opened BikeSim.
- 52 planned a route (14%).
- 36 started a ride (69% of those who planned one), in 8 cities. DC had the most, with 21.

The ride works: once people plan a route, most of them ride it. The leak is earlier. About 6 in 7 visitors look at the map and leave without setting a start. That first click is what I'm working on next.

## How it's built

Claude Code wrote the code with me, on Next.js and MapLibre. The ride is Google Street View photos with a 3D cyclist drawn on top in three.js, which stays on the road when you drag to look around. Google charges per ride, not per kilometer: three photo loads per ride, about 4 cents after the free 5,000 loads a month (roughly 1,600 rides). [PLACEHOLDER: what you've spent so far.] GPT Image 2.5 on Higgsfield made the logo and a landmark icon for each city, like the Capitol for DC and the Space Needle for Seattle.

![On a phone: the route is ready, and the next step is right there](images/05-phone.jpg)

Ride your commute at [bikesim.org](https://bikesim.org), then tell me which block surprised you. And which city should be next?
