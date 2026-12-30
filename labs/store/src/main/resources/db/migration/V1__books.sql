create table books (
 id bigint generated always as identity primary key,
 title varchar(160) not null,
 request_key varchar(100) unique not null
);
create table outbox (
 book_id bigint primary key references books(id),
 sent boolean not null default false
);
create index pending_idx on outbox(book_id) where not sent;
create table search_books (
 book_id bigint primary key,
 title varchar(160) not null
);
