<!--
Before posting, William to check:
1. (Done) Motivation is filled in from your own words.
2. Fill [PLACEHOLDER: what you've spent so far] in "How it's built" (Google Maps and Higgsfield), or delete that sentence.
3. Refresh the usage numbers on posting day (PostHog project 648100, unique people), and recompute the percentages. They include your own devices and test runs. Only 1 person has a ride_finished event: rides are real time (a 7 km Street View ride takes about 23 minutes at 1x), and the event may only fire on a natural finish.
4. Lesson 4 names Nicolas Tiziou. Check he is happy to be named, and tag him on LinkedIn when posting.
5. Lesson 4: confirm "hundreds" of test trips, or change the number.
Images: 01 to 05 are from the live site (bikesim.org) on 2026-11-27: the Georgetown to Union Station example trip in DC. 06 to 09 are from bikesim.org/about on 2026-11-28.
-->

# Lessons from building BikeSim: a 3D simulation tool for biking in your city

![The first screen: every street in the city nearest you, colored from calm to hostile](images/01-home.jpg)

Try it at [bikesim.org](https://bikesim.org). Here is what I learned building it.

## Why I built it

I love biking in DC, but busy roads stress me out, so I usually stick to trails or piece together quiet streets myself. But it takes a long time to prep the routes because Google map does not tell you what riding on a road will feel like.

In October I joined the Civic Tech DC hackathon. Another Civic Tech DC project, RideScore DC, had already rated every block in Washington DC on a standard scale called Level of Traffic Stress, which runs from 1 (calm enough for a child) to 4 (a road only confident riders will take). I spent three days building RideSim DC on top of that data, and two days after the hackathon I renamed it BikeSim and expanded it in 13 major US cities, including New York City, San Francisco, Boston, Los Angeles, Chicago, Philadelphia, Pittsburgh, Seattle, Minneapolis, Austin, Denver, and Portland.


![A trip from Georgetown to Union Station: the lowest-stress route, colored by stress, with the hostile stretches listed](images/02-trip.jpg)

## Lesson 1: Focus means saying no to good ideas

The first version, which I finished on October 1, had four features:

1. **Explore** showed the stress map.
2. **Islands** showed neighborhoods you can't leave by bike without crossing a busy road.
3. **Build** let you add a protected bike lane and watch those neighborhoods connect.
4. **Ride** let you ride a trip.

You also had to pick one of three kinds of rider before starting.

None of these were bad ideas. But when I looked at the whole website that evening, I could see four products sharing one screen, with the one that made BikeSim different buried among the others. A first-time visitor had to choose a mode and a kind of rider before anything happened, and might never reach Ride at all. Every feature I added made the one that mattered harder to find.

Steve Jobs explained this well at Apple's developer conference in 1997: "People think focus means saying yes to the thing you've got to focus on. But that's not what it means at all. It means saying no to the hundred other good ideas that there are."

So that evening I cut every mode except Ride, with a note to myself that "the highlight is simulation; less is more." The cut enabled me to focus on making Street View feel smooth: loading the next photos ahead of the rider, fading between them so the screen never flashes, and placing the 3D cyclist so it stays on the road when you look around.

Steve Jobs also said that "simple can be harder than complex: you have to work hard to get your thinking clean to make it simple." That was true here. It took two days of cutting to get the purpose of this app to something that fits in one sentence: allow riders to simulate their trip before they ride it.

## Lesson 2: Remove every bit of friction before the first ride

Every screen between a visitor and the magic is friction that loses people, so BikeSim has no landing page. When you open it, you are already looking at the stress map of the city nearest you.

One click sets your start, and then the map walks you through three numbered steps: 1 · Start, 2 · End, 3 · Ride. **Start the ride** is the only green button on the site, and it gently pulses until you press it. My test was that my mom should know what to press without asking.

Friction also hides in small details, which mattered more than I expected:

- The map first opened turned about 22 degrees, so north wasn't at the top of the screen. New visitors found that confusing, because every other map they use puts north at the top, which made it harder to recognize their own city. Now the map always opens with north at the top.
- During a ride, a 3D cyclist rides just ahead of you in the Street View photos. On phones it was only about 5% of the screen's height, small enough to miss, because the view was as wide as on a laptop but squeezed onto a narrow screen. I zoomed the view in on phones and placed the cyclist a little closer, so it now takes up about 16% of the screen's height.

![Riding up Wisconsin Avenue in Georgetown. The red ring under the cyclist means this block is hostile](images/03-street-view-ride.jpg)

## Lesson 3: Defaults matter for user experience

Most people never change a default, so the default is the experience most of them will have. At the hackathon I made Shortest the default on purpose: you rode your usual route, felt how hostile it was, and then got offered the calm one. That contrast made a great demo.

It made a poor first experience, though. People come to BikeSim because they want a calmer way to ride, and with Shortest as the default, the first thing most of them would get was the busy route they were trying to avoid. Two days after the hackathon I reversed it, so the default now matches what people came for:

- Lowest stress is the first route you see, and the one you ride unless you switch.
- The finish card still shows the contrast by telling you what you skipped: "The shortest route is 5.2 km (about 21 min) but has 4.8 km more hostile riding. You avoided it."

![The finish card: the shortest route would have had 4.8 km more hostile riding](images/04-finish-card.jpg)

## Lesson 4: Listen to your users, because they find what your tests miss

I tested hundreds of trips before launch, but I could only check them against what I knew to look for. I don't live in Minneapolis, so I didn't know that the Midtown Greenway, a car-free bike trail across the south side of the city, is where local riders go to avoid traffic. Nicolas Tiziou, who rides there, did, and he shared the valuable feedback that BikeSim's lowest-stress route skipped the Greenway entirely.

I took his report seriously and checked a trip from Uptown myself. The route took 31st Street, a level-3 street one block from the trail. The trail was in the data, so the problem was my routing: it only penalized the worst streets (level 4), which meant a car-free trail and a fairly busy street counted the same. 

His feedback led to two fixes:

- Trails now count as calmer than any street.
- Trail ramps that stopped a few meters short of the street now connect to it, so the router can actually get onto the trail.

The calm route now weighs every meter of riding by how stressful it is. A meter on a trail counts as 0.8, a meter on a calm street as 1, and a meter on a hostile street as 40, so the route will ride far out of its way to stay on a trail and off a busy road:

![What one meter of riding counts as on each kind of street: 0.8 on a trail, 1 calm, 1.15 low stress, 1.6 stressful, 40 hostile](images/09-route-costs.jpg)

I rebuilt the data for all 12 cities that use OpenStreetMap (DC uses RideScore's own data), and on nine test trips the calm routes:

- dropped almost every level-3 street,
- added no level-4 streets,
- and got between 0% and 23% longer.

Thank you, Nicolas, for the valuable feedback. If you know a calmer route in your city than the one BikeSim picks, please let me know.

## The first seven weeks

From launch on October 5 to November 27 (unique people):

- 376 opened BikeSim.
- 52 planned a route (14%).
- 36 started a ride (69% of those who planned one), in 8 cities. DC had the most, with 21.

Once people plan a route, most of them ride it, so the ride itself works. The leak is earlier: about 6 in 7 visitors look at the map and leave without setting a start, and that first click is what I'm working on next.

## How it's built

BikeSim takes a city's street data through four steps before it reaches your screen:

![How BikeSim is built: open data, the data pipeline, Cloud Storage, and your browser](images/06-architecture.jpg)

1. **Open data.** Street data comes from OpenStreetMap, along with the official stress maps that Chicago, Boston and Philadelphia publish. DC uses RideScore DC's own scores.
2. **The data pipeline.** A Python pipeline, run once for each city, cuts out the city, keeps the streets you can ride on, scores every block from 1 to 4, and packs the result into compact files.
3. **Cloud Storage.** Those files are published to Google Cloud Storage as static files, so there is no database behind the street data.
4. **Your browser.** Your browser downloads the city's files, draws the map with MapLibre, works out both routes on your own device, and plays the ride.

Because your device does the routing, there is no routing server to run, and the whole app can scale to a new city by adding a few files.

The most important step is the scoring. Outside DC, BikeSim rates each block from OpenStreetMap using published criteria (Furth, Mekuria and Nixon, 2017), which look at the bike facility, the speed limit, the number of lanes and the type of road. The grid below shows how they combine:

![How BikeSim scores a street: rows are street types, columns are speed limits, and colors show the stress level](images/08-stress-grid.jpg)

Where a city publishes its own stress map, as Chicago, Boston and Philadelphia do, BikeSim uses that instead. To check how accurate my method is, I ran it on DC, where RideScore has official ratings, and for 85% of street length my estimate either matched or was one level off.

These are the tools behind it:

![The tools BikeSim is built with: the website, maps and the ride, and data and services](images/07-built-with.jpg)

Claude Code wrote the code with me. The ride shows Google Street View photos with a 3D cyclist drawn on top in three.js, and the cyclist stays on the road when you drag to look around. I used GPT Image 2.5 on Higgsfield to make the logo and a landmark icon for each city, such as the Capitol for DC and the Space Needle for Seattle.

The main running cost is Street View. Google charges per ride rather than per kilometer, at three photo loads a ride, which works out to about 4 cents a ride after the first 5,000 free loads each month (roughly 1,600 rides). [PLACEHOLDER: what you've spent so far.]

![On a phone: the route is ready, and the next step is right there](images/05-phone.jpg)

Ride your commute at [bikesim.org](https://bikesim.org), and then tell me which block surprised you and which city should be next.
