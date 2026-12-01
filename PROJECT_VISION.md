# Project Vision

## What we are building

A one-page web app for finding **leisure events in Toronto** that anyone can go to or sign up for, such as Christmas markets, skating nights, light festivals and free concerts.

The left side lists Events and works like the Google Maps results panel. The right side is an interactive map with a pin for each Event. A search box and filters narrow down both sides together.

## Why

Toronto's public, things-to-do events are spread across city pages, venue sites, Eventbrite and social posts. Mixed in with them are networking meetups and private bookings that someone looking for a fun Saturday doesn't want to see. This app shows a single list of only the public leisure events, laid out on a map.

## How it works

- **GrokBot** (out of scope for this repo) searches the web by itself, decides what counts as a leisure Event, and writes Events into a Supabase database. `DATA_MODEL.md` is the contract it writes to.
- **This app** only reads that database and presents the Events. It never creates or edits Events.

## Who it is for

Anyone in Toronto, residents or visitors, looking for something to do. There are no accounts and no logins. Signing up for an Event happens on that Event's own Sign-up URL.

## Success for the first version (60 minutes)

Running locally, a person can open the app, see upcoming Toronto Events from Supabase in a list and on a map, filter them by text, Category, date and price, and click through to sign up.

## Out of scope

- Finding, collecting or cleaning Events. That is GrokBot's job.
- User accounts, saved Events, sign-up inside the app, reviews.
- Cities other than Toronto.

See `GLOSSARY.md` for the meaning of the terms used here.
