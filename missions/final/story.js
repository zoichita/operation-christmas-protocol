const LastFile={
 wedding:[2027,9,4],
 letter:`My dearest Dimitris,

Today, you became a detective, a warrior, an athlete, an explorer and a treasure hunter.

You solved mysteries, defeated powerful opponents, pushed beyond your limits and survived the wilderness.

But there is something The Architect never told you.

You never had to prove anything to me.

Not your intelligence.

Not your strength.

Not your courage.

Because long before this adventure began, you had already won the most important thing you could ever win.

My heart.

I created this little adventure because I wanted to give you something more than Christmas presents.

I wanted to give you an experience, a memory and another reason to smile.

Something made especially for you.

And although you have spent today searching for five hidden treasures, I want you to know that I found my greatest treasure a long time ago.

You.

Of all the adventures we have shared, there is one that will always hold a special place in my heart.

Sweden.

Surrounded by snow, far away from home, we began one of the most beautiful chapters of our story.

It was there that our future together became a promise.

And now, every snowy landscape reminds me that even the coldest places in the world can hold the warmest memories.

The mountains, the snow and the adventures in this game were all part of a fictional world.

But my love for you is the most real thing in it.

And if I could choose my travelling companion for every adventure, in every world, in every lifetime...

I would choose you.

Every single time.

On September 4, 2027, we will begin a new chapter of our lives together.

There will be adventures we haven't imagined yet, places we haven't discovered, challenges we will overcome and countless memories waiting to be made.

And whatever life brings our way, I know there is no one else I would rather have by my side.

Of all the adventures we could have, my favourite will always be the one we share.

This operation may be complete.

But our greatest adventure is only beginning.

Merry Christmas, my love.

Your future wife.

Your forever teammate.

Your Architect.

Zoi ❤️`,
 intro:`Agent,

You solved the impossible case.

You defeated the warriors of the Frost Arena.

You mastered the limits of your own strength.

You survived the frozen wilderness.

Impressive.

I almost feel bad about what comes next.

Almost.

Five treasures remain hidden.

But this time, the battlefield is not inside your screen.

It is your own home.

Everything you have collected will help you find them.

One final rule:

Do not open any of the recovered packages until I give you permission.

Trust me. It will be worth the wait.

— The Architect`,
 clues:["Before you conquer the highest mountains, you must search above your own world.","Every secret agent needs a disguise. Find the place where identities hang in silence.","Even the greatest warriors need somewhere to rest after battle. Search the place where comfort defeats exhaustion.","Your energy reserves are low. Search the place where ingredients become fuel.","Your final mission ends where every dream begins."],
 comments:["","Three warriors defeated. One wardrobe infiltrated.\n\nYour tactical versatility continues to impress me.","Excellent coordination.\n\nAll that training, and your next objective is a sofa.\n\nLife is full of surprises.","Destination confirmed.\n\nA successful expedition requires adequate supplies.\n\nConsider this a reward for surviving without your usual protein intake.","The final treasure awaits.\n\nBring it back with the others.\n\nThere is something you need to see before this operation ends."],
 items:['Delivery Manifest','Arena Pass','Training Cadence','Trail Coordinates','Cipher Wheel'],
 titles:['Beyond the Walls','The Warriors’ Legacy','The Rhythm of Victory','The Final Coordinates','The Architect’s Cipher'],
 art:['','investigation/pass.svg','tournament/cadence.svg','training/trail.svg','wilderness/wheel.svg'],
 places:['ATTIC','WARDROBE','LIVING ROOM','KITCHEN','BEDROOM'],
 memories:['The Briefing','The Perfect Lie','The Frost Arena','Project: Limit Break','The Frozen Frontier','The Final Five'],
 scenes:['summit.png','investigation/world.webp','tournament/arena.webp','training/hub.webp','wilderness/outpost.webp','final/desk.webp'],
 hints:[
 ['Think of the journey from the walls to the open world.','The breach comes before the battle at Trost.','Stohess comes after Trost. The basement discovery comes before the ocean.'],
 ['Match the fighters to their styles.','Kael is swift. Drakon relies on power. Zenith stays composed.','Kael — Speed · Drakon — Strength · Zenith — Control','Recall the bracket. Choose Kael, Drakon, then Zenith.'],
 ['Watch for the repeated circle.','Use Slow or Static to study each pulse.','Copy the symbols in order.'],
 ['North is up. East is right.','Follow the log from the origin.','Three right, two down, two left.'],
 ['How many missions did you complete before the treasure hunt?','Set the wheel so that the inner A matches the outer F.','The encrypted G corresponds to the decoded B.']
 ],
 days(now=new Date()){
   const [y,m,d]=this.wedding;
   return (Date.UTC(y,m-1,d)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000;
 }
};
