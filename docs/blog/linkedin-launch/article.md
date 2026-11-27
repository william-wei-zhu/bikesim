<!--
Before posting, William to check:
1. Fill [PLACEHOLDER: why I care] in Motivation: your own reason for caring about how a bike trip feels.
2. Fill [PLACEHOLDER: cost] in Learning 2 with what Google Maps and Higgsfield actually cost you, or delete that sentence.
3. Refresh the usage numbers on posting day (PostHog project 648100, unique people). They include your own devices and test runs. Only 1 person has a ride_finished event: rides are real time (a 7 km Street View ride takes about 23 minutes at 1x), and the event may only fire on a natural finish. Keep, drop or explain that line.
4. Learning 3 credits "a rider in Minneapolis". Add their first name if they are a friend and happy to be named.
Images: all five are from the live site (bikesim.org) on 2026-11-27: the Georgetown to Union Station example trip in DC.
-->

# Lessons from Building BikeSim: ride a bike trip virtually before you ride it

![The first screen: the live stress map of the city nearest you, with every city beside it](images/01-home.jpg)

I built [BikeSim](https://bikesim.org), a site where you pick a bike trip in one of 13 US cities, see how stressful every block is, and then ride it virtually through real Street View photos.

## Motivation

[PLACEHOLDER: why I care about biking and what a scary block feels like to a new rider.]

Most people who want to bike can't tell what a trip will feel like before they go. A map shows a blue line. It does not tell you that block 3 is a six-lane road with no bike lane.

BikeSim started as RideSim DC, built in three days for the Civic Tech DC hackathon on October 3, 2026. It used RideScore DC, a Civic Tech DC project that scores every block in Washington for Level of Traffic Stress, from 1 (calm, fine for a child) to 4 (hostile, only for the most experienced riders). Two days after the hackathon I took it national as BikeSim, with 13 cities from Seattle to Austin.

Here is how it works. You click a start and an end. BikeSim draws the lowest-stress and the shortest route with every block colored by stress, and lists the hostile stretches you can't avoid. Then you press Start the ride.

## Learning 1: Cut the product down to the one feature people remember

To make BikeSim easy to understand in a few seconds, it has to do one thing: let you ride the trip before you ride it.

![A trip from Georgetown to Union Station: the lowest-stress route, colored by stress, with the hostile stretches listed](images/02-trip.jpg)

The first version, on October 1, was a different product. Its tagline was "Break the walls, ride the city." It had four modes: Explore, Islands (which residents are cut off by busy roads), Build (click a street to add a protected bike lane and watch the islands join up) and Ride, plus a picker for three kinds of rider. That evening I cut everything except Ride. My note was: "the highlight is simulation; less is more."

The cuts kept coming over the next day:

- **Google's photorealistic 3D city:** it looked impressive. I removed it, and the ride got simpler.
- **3D stress walls:** walls rising along busy streets. They felt like walls, so streets are now flat lines colored by stress.
- **A red glow around the screen on hostile streets:** this is not Counter-Strike.
- **A row of distance, time and hostile stats, and a sentence explaining the route trade-off:** neither was needed.

## Learning 2: Show the magic in the first second, and make the next step impossible to miss

To get a first-time visitor to ride, the ride has to be one obvious click away from the moment the page opens.

There is no text landing page. You open BikeSim and you are already looking at a live stress map of the city nearest you. One click on that map sets your start. Then the map tells you what to do next, in three numbered steps: 1 · Start, 2 · End, 3 · Ride. The Start the ride button is the only green button on the site, and it gently pulses until you press it. My test was that my mom should know what to press without asking.

Small details mattered. The map first opened rotated, which confused first-time users, so now north is up. On phones the rider looked tiny, so I moved it closer.

![Riding up Wisconsin Avenue in Georgetown in Street View. The red ring under the rider means this block is hostile](images/03-street-view-ride.jpg)

The ride itself is real Google Street View photos with a 3D rider drawn on top with three.js, who stays on the road as you drag to look around. Google bills per panorama load, not per photo, so each ride costs three loads however long it is. [PLACEHOLDER: cost.] Claude Code wrote the code with me, on Next.js and MapLibre. GPT Image 2.5 on Higgsfield made the logo and a landmark icon for each city, such as the Capitol for DC and the Space Needle for Seattle.

## Learning 3: The default route is a product decision

To help people find a calm way to ride, the route BikeSim shows first has to be the calm one.

![The finish card: you rode the lowest-stress route, and the shortest route would have had 4.8 km more hostile riding](images/04-finish-card.jpg)

At the hackathon the default was Shortest, on purpose: ride the usual route, see how hostile it is, then get offered the calmer one. It made a good demo. Two days later I reversed it. People come to BikeSim for the calm way, so Lowest stress is now the default. The finish card still shows what you skipped: "The shortest route is 5.2 km (about 21 min) but has 4.8 km more hostile riding. You avoided it."

Outside DC, BikeSim scores every block from OpenStreetMap with published stress criteria (Furth, Mekuria and Nixon, 2017), or uses the city's own stress map where one exists (Chicago, Boston, Philadelphia). Checked against RideScore in DC, it lands within one level on 85% of the street length.

Real riders found what my tests missed. A rider in Minneapolis reported that the lowest-stress route skipped the Midtown Greenway, a car-free bike trail. When I checked a trip from Uptown, the route took 31st Street, one block from the trail. The trail was in the data, but the route only avoided the most hostile streets, so a trail counted the same as a busy one. Now trails count as calmer than any street, and I rebuilt all 12 OpenStreetMap cities so trails connect to the streets around them.

![On a phone: the route is ready, and the next step is right there](images/05-phone.jpg)

## The first seven weeks (Analytics from PostHog)

From launch on October 5 to November 27 (unique people):

- 376 opened BikeSim.
- 52 planned a route.
- 36 started a ride, in 8 cities. DC had the most, with 21.
- 24 picked a city from the home page (since it got a city list on October 10).
- 2 signed in.

Ride your own commute before you ride it at bikesim.org.
