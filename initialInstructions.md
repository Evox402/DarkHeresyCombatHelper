I want to create a small PWA web app which can be used by Pen and Paper players who play Dark Heresy during combat encounters.

The problem currently is that there are many modifiers during combat which can be confusing. Players often forget bonuses or penalties.
So this App should be a small helper where a player can quickly mark which conditions are active for the current situation and sees the overall modifier value for his roll.

The main idea looks like this.
- User can put in his weapons with the standard values
- User can select which modifier are on the weapon (accurate, mono, red-dot and so on)
- App shows menu with like a tile/grid menu for the different menus and functionalities
- Player wants to do a range attack -> clicks on range tile and goes to screen
- can select weapon, default weapon is selected
- then there is a tile/grid menu with different combat situation that would cause modifieres
- Player is aiming with an accurate weapon and is shooting into melee and he is in range -> so he selects:
    - single shot
    - aiming full
    - into melee
    - in range (it shows the weapon range as a small number)
- app adds up the bonus (single shot, aiming, red dot) and substracts the penalties (into melee)
- at the bottom of the App it shows the current modifier number (below or above it shows the symbols of the modifiers and their value to see how the calculation is composed)

Same for melee attacks.
Note that some modifiers are based on the weapon and certain conditions like single shot, half burst, full auto burst or environmental stuff like bad vision, cover or shooting from/into melee or lying down and so on.

All tiles must be grouped accordingly so that a player can really quick scroll through each area and select the tiles.

He can toggle if the tiles should stay selected for the next attack or if reset every time.
There should also be a reset tiles button on top.
There should also be templates via a dropdown menu on top where players can select conditions that are often present.
As its a helper/companion app the menu and usability should be with a big grid/tiles so selecting it parallel to the playing can be achieved quickly.
User flow and speed is important. No deep nested menus or hidden stuff.

We want to use Claude Design to validate usability. All functionalities should be able to be ported and used in Claude Design.

Deployment via github as PWA.

General design flair should match the Warhammer 40k grim dark aesthethic. You can use warhammer assets as we don't use it commercially so we don't run into copyright claims.
The flair should be similar to the adeptus mechanicus so aquilla, skulls and the green old school computer screens with candles and so on. You can probably find inspiration on the web (Rogue Trader PC game menus and so on).
Icons should be easy to recognize so that after a short time players fastly recognize the tiles by the icon alone.

The rulebook is inside PenAndPaper/DarkHeresyCombatHelper/book but can also be found in the PenAndPaper/RulesetAnalyzer project where it was already fully or partly ingested and can probably be easier searched via a subagent that uses the RulesetAnalyzer's query system.

Perform the brainstorm process after you gathered all information and prepare all document needed for the Claude Design and later implementation once the design works.

