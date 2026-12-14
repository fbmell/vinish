// Prisen, Vinish viser: flaskeprisen ved køb af en kasse (mængdepris ved højst 12 fl., fx "6 stk. à 89 kr."), når den er lavere
// end prisen for én flaske. De fleste køber en hel kasse, når den er meget billigere – enkeltprisen står med småt under.
export const price = w => (w.pm && w.pm < w.p - 0.001 ? w.pm : w.p);
export const casePrice = w => !!(w.pm && w.pm < w.p - 0.001);

// Over 1.000 kr. pr. flaske er sjældent relevant: vises efter de andre, er ikke med i fremhævede lister ("Ugens fund", forslag …)
// og vises mere afdæmpet. Man kan stadig finde dem (søg "over 1000 kr." eller sortér efter højeste pris).
export const PRICEY = 1000;
export const pricey = w => price(w) > PRICEY;
export const cheapFirst = (a, b) => pricey(a) - pricey(b);
