'use client';

/*
- fetch live currency conversion for estimate when doing cross currency transfers
- display list of existing recipients, alpha ordered (provide as prop form server fetching)
- list includes own accounts by defualt ,excluding destination
- "new recipient" option, with mini-dialogue to insert name and IBAN
- if destination is outside of "Super Bank", display note about currency conversion
- if destination is inside current Bank, no conversion fee exists
- on destination is selected, and currency estbalished, input for amount
- confirmation screen with mock auth step and mock destination account holder name verification
- OK or FAILED end screen
- fomr validation + WCAG check
*/
export default function CreateTransaction() {
  return <div>CreateTransaction</div>;
}
