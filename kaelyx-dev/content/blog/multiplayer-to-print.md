---
title: "Using multiplayer techniques to hide lag in web-to-print sites"
description: "Learning how multiplayer games hide lag through server authoritative reconcilliation and client side prediction and exploring how this can be applied to slow web requests to improve user experience."
date: 2026-12-30
category: development
tags: [web, performance, ux]

sources:
    combinatorial_explosion:
        type: link
        url: https://en.wikipedia.org/wiki/Combinatorial_explosion
    curse_of_dimensionality:
        type: link
        url: https://en.wikipedia.org/wiki/Curse_of_dimensionality
    compensation:
        type: link
        url: https://www.gabrielgambetta.com/lag-compensation.html
    reconciliation:
        type: link
        url: https://www.gabrielgambetta.com/client-side-prediction-server-reconciliation.html
    milliseconds_make_millions:
        type: link
        author: Olga Demidova
        url: https://web.dev/case-studies/milliseconds-make-millions
    glinden:
        type: link
        author: Greg Linden
        url: https://glinden.blogspot.com/2006/11/marissa-mayer-at-web-20.html
---

### The Issue

*What is web-to-print?*
Web-to-print are a category of ecommerce websites that allow a user to pick a product, upload an image or artwork and receive the selected product with their image or artwork printed on it.

On a web-to-print platform, a product is typically lean. It becomes a line item through the combination of selected options, which slowly narrow the product down to a Stock Keeping Unit (SKU).
Some products have many options with lots of possible values. Think books, where the number of pages is an option value. Or flyers, where size, fold type, paper type, paper weight, finish, printed sides etc. are all possible options. The SKU Space is massive!

The original design relied heavily on caching, so uncached combinations were slow. If a user generated a new combination, it could take over ten seconds to get a response from the server.

Multiplayer games have a similar problem. Your input has to travel to a server and back before it officially counts, yet your character moves the moment you press a key. Games can't remove the lag, so they hide it, with techniques like :source[lag compensation]{cite=compensation} and :source[client-side prediction and server reconciliation]{cite=reconciliation}. These concepts could be abstracted and implemented in web-to-print.

There were two facets we decided to look at: the overall processing efficiency and the user experience. This post is mostly about the second, but it helps to know why the server can't just answer instantly.

### Combinatorial Explosions
A SKU in this system is a product plus one concrete value for each of the option types associated with that product.
This allows us to express each product's SKUs as an N-dimensional space, where each dimension is an option type and the SKU's position along that dimension is its selected option value.

The size of the space is the product of the number of values in each dimension, so it grows exponentially with each option type added. Even 10 options with 10 values each gives 10 billion combinations. This is a :source[combinatorial explosion]{cite=combinatorial_explosion}, and across a full catalogue it makes precomputing everything unmanageable.

There are several issues making the computation more complex. The first is that the space is sparse. Its set of exclusion rules makes certain combinations impossible, for instance, a paper finish that isn't available below a certain paper weight. The valid SKUs are scattered through the space at an unknown density, reminiscent of the :source[curse of dimensionality]{cite=curse_of_dimensionality}, which most machine learning courses at university cover.

The next issue is that prices can't be inferred from neighbours. Even with every other option value fixed, knowing the prices for option values k-1 and k, the system cannot reliably work out the price for value k+1. Each uncached SKU has to be calculated from scratch.

Finally, the last issue is that quantity is considered one of the dimensions due to the possibility of different unit pricing for different higher and lower bounds of quantity. Maybe 1 to 100 is one set of price jumps while 100,000 to 250,000 has different pricing jumps. The User Interface (UI) also shows pricing as a matrix, so the server has to price the selected SKU and all of its neighbours along the quantity axis.

### Making the Server Faster
The biggest gains came from doing less work on the cold path, where nothing is cached yet:
* **Fixing an N+1 query problem.** Our Object-Relational Mapping (ORM) layer fetched a list, then hydrated each object in it with its own database call. Replacing those loops with batched, structured queries saved a lot of round trips.
* **Removing duplicate computations.** A SKU passes through several stages, such as content, pricing and delivery, and each one repeated the same calculations. A shared Data Transfer Object (DTO) let us compute those values once and reuse them in later stages.

Then we added layers of caching to create a hot path:
* **SKU caching.** Each visited SKU is serialised and stored for a while, keyed by its product and option values. Best-sellers are nearly always ready to go.
* **Request caching.** The option values live in the `GET` request's query parameters, so whole responses can be cached in a web server cache, a reverse proxy cache and a CDN.
* **Sparse precomputation.** Users are most likely to move along the quantity and turnaround axes. The first visit to a SKU computes its neighbours along both, ready for the next click.

Slow, complex products are now roughly nine times faster on the cold path in production, and cached requests feel near-instant!

### The UX Solution
Big wins all around! Except...

A user still sees a bunch of slow-to-update, disabled, changing option fields when they make a change to an option value. Not great UX. We had made the server much faster, but there was still lag, and it was time to do what games do and hide it. During later front-end work, we were able to refine and improve how the front-end application interacts with the back-end server mentioned above.

Even a few hundred milliseconds of site speed degradation can cause conversion rates to drop. Olga Demidova writes about this in :source[Milliseconds make millions]{cite=milliseconds_make_millions}, which summarises the Google-commissioned Deloitte research of the same name. Former Amazon engineer Greg Linden also claimed back in 2006 that every 100ms of added latency showed :source[a significant drop in revenue rates]{cite=glinden}. Although delayed responses or disabled inputs from the client waiting for the server to respond are not directly what the research covers, reducing them cannot hurt.

We also observed that ordering customisable printed products is an exploratory process, with users rapidly changing option values and exploring their different pricing. Paired with the above statistics, this makes it more important to reduce the latency and delays users see while the server does its large amount of processing.

A faster server or more efficient code can make the wait shorter, but the user still has to wait.

#### The Lockout solution
When a user changes an option value for an option, the entire site got a 'lockout' overlay that stopped them from changing any other values while the front-end is waiting for the server to respond with the updated option values and information.

This exists because it is a cheap, easy, safe option. The client and server can never disagree.
This is far from perfect though, because 5 changes mean 5 potentially long waits for the server to respond.
Imagine your character in a multiplayer game freezing every time you send a single input to the server.

#### The implemented new solution
The new solution stops waiting for the server. When the user changes an option, the client shows it straight away and checks with the server in the background.

For a single change, this is a pretty safe guess. Every response from the server includes the options that are valid from the current SKU, so the user can only pick something we already know is allowed.

The gamble is when they make a second change before the server has replied to the first. The options on screen are still the ones for the old SKU, so the new combination might not exist. Most of the time it does. When it doesn't, we have to correct it. This will be explained further on.

### The Optimistic Reconciliation Loop

When a change happens, the local model of the product is updated and a request is sent to the server with the change. The server then responds with the updated values. Typically these will match and no changes from the response are needed, just an updated price. If the client got it wrong, then the server overwrites the local model and the server's response takes precedence.

```
 User            Client                     Server
  |                |                          |
  |---300gsm------>|-- request new SKU ------>|
  |<--shows 300gsm-|                          |
  |                |                          |
  |<--shows price--|<- confirmed SKU----------|
  |                |                          |
  |                | same as predicted?       |
  |                |   yes: do nothing        |
  |<--corrected ---|   no:  use the server's  |
```

#### How this maps to a multiplayer game

If you are walking in a multiplayer game, the game will instantly show your movement.
Say there is a wall, an obstacle, in your way. You will send a position update to the server and you will move. The server will then respond that you can't make this move due to the wall. Instead, it provides your last 'safe' position and the client keeps you there, so you can't just phase through the wall.

| Multiplayer game       | Product page                                 |
| ---------------------- | -------------------------------------------- |
| Player input           | Changing an option                           |
| Player position        | Selected SKU                                 |
| Walls and obstacles    | Exclusion rules                              |
| Client-side prediction | Updating the form straight away              |
| Game server            | Pricing and validation back-end              |
| Server reconciliation  | Overwriting the local copy with the response |

#### What we don't predict
We predict the selection, but never the price. The client knows which options are valid one change away, but it has no idea what they cost. As covered in Combinatorial Explosions, the price of one SKU tells us nothing reliable about the one next to it, and there are far too many to send them all to the client up front.
So the price stays hidden until the server responds. Showing the wrong price is worse than showing none for a moment. Games do this too: you might see blood as soon as you land a hit, but the enemy's health doesn't drop until the server :source[confirms it]{cite=reconciliation}.
The exception is quantity. Those prices are already in the matrix and are typically precomputed.

#### Replies that arrive late
A user can send several changes in rapid succession. Say change A is sent, then change B. If A's reply arrives last, it must not overwrite B.

Games can solve this by numbering each input, so the client knows which ones a reply covers :source[(Gambetta explains this well)]{cite=reconciliation}. Ours is simpler: the latest request wins. Each request contains every selected option, so B already includes A's change and we can safely throw A away. When a new change is made, we cancel the previous request with an `AbortController`, so its reply can never overwrite the newer one. This stops an old response from causing a weird catch-up event, where the user's changes happen again as the client reconciles the server's responses.

### 'Rubber Banding'
#### What is 'rubber banding'?
If you've played an online game on a bad connection, you've probably seen this. You run forward, the connection stutters and you snap back to where you were a moment ago. Your client guessed where you would be, the server disagreed, and your client had to correct itself.

On a product page, it looks like picking an option, seeing it selected, then watching it change back.

#### Why is it possible to see it in this context?
The server's response isn't just the SKU and its associated data. It also includes every option value you can get to with a distance of one from the current SKU, meaning one option changed and everything else left alone. The exclusion rules have already been applied to that list, so any single change from it is valid.

That list is only correct for the SKU it came with. If the user makes a second change before the server has replied to the first, they're picking from the old list. They end up a distance of two from the last confirmed SKU, and that combination is potentially invalid. The client might show something that doesn't exist until the server replies and corrects it.

For example, say you start on 150gsm paper with no lamination. Changing to 100gsm is valid, and so is adding lamination. Doing both isn't, because the lamination needs heavier paper. If you make both changes quickly, the client has no way of knowing they clash until the server replies.

```
 150gsm, none  ---- valid ---->  100gsm, none
      |                               |
    valid                          unknown
      |                               |
      v                               v
 150gsm, laminated -- unknown --> 100gsm, laminated
                                  (excluded)
```

The old lockout never had this problem, because the second change had to wait for the first to finish.

#### Where do we snap back to?
The client doesn't try to work this out. Whatever the server returns is where we land, which is the 'nearest' valid SKU. Typically that is the last 'good' SKU, the last one the server confirmed. In the example above, that means going back to 150gsm with no lamination.

To the user, it looks like the option they picked didn't stick. The response also brings a fresh list of option values, so the next change they make starts from a valid SKU again.

In a game, a little snap back is annoying but not too dangerous. In print, an option that changed without the user noticing could mean an entirely rejected order line item, so the end user should never be able to order an impossible combination of options.

### Server-side calls the shots
As mentioned several times before, the server state is the authoritative state. The client just holds a prediction while waiting for the server to respond.
This gives us a two-pointer state system, each with a different job:

|              | Predicted state             | Authoritative state           |
| ------------ | --------------------------- | ----------------------------- |
| Lives on     | Client                      | Server                        |
| Speed        | Instant                     | One round trip                |
| Knows        | Valid changes one step away | Every rule and price          |
| Can be wrong | Yes                         | No, it is the source of truth |
| Used for     | Showing the form            | Pricing and ordering          |

Games do this because you cannot trust the client. Cheating players or players with poor connections could get advantages.
The web-to-print solution implements this to stop an impossible product SKU from being ordered or the wrong price from being displayed against a correct product SKU.

### The Result
Before: change, lockout, wait, repeat. After: change, change, change, with the price catching up and the add to basket not unlocking until the server has fully reconciled the expected state.
No lockout of the product options and no disabled fields. It looks instant and reconciles in the background, providing the price at this time too.

#### The trade-offs
There is additional complexity on the client, with more care needed for the requests made. This is especially important during server-authoritative corrections, which appear as the occasional snap back, or 'rubber banding'.

Another side effect of all of this is that now users can make requests faster, which means that server load can be higher. Before, the client was limited by the server's response and the lockout. Now they can possibly make several requests while the first one is still resolving, causing that added strain we tried to remove. This is where the hot path caching makes up for it.

#### Wrapping up
The two halves, both front-end and back-end, work together to reduce perceived input lag, similar to how multiplayer games handle it. A faster server means each guess is unconfirmed for less time, so there is less chance of a snap back, and the new loop means that the user sees little to no lockout while making changes.
It's very hard to remove delays altogether, especially when they come from computationally complex operations that are authoritative, but the system can choose where the user experiences it and how the experience feels.
The fix for slow, complex web requests? Apparently came from trying to make gamers shooting each other feel fair.
