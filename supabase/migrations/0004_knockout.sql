alter table matches
  add column home_pens int check (home_pens >= 0),
  add column away_pens int check (away_pens >= 0),
  add column slot int;
