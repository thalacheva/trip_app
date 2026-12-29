\restrict pxd8oHLLtho3mQOvhDH0YtTxo8abOeHWMA1I3QSnsI8YiMktbS6Pq7EF60nTgbw

-- Dumped from database version 18.7 (Homebrew)
-- Dumped by pg_dump version 18.7 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: postgis; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;


--
-- Name: EXTENSION postgis; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION postgis IS 'PostGIS geometry and geography spatial types and functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ar_internal_metadata; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ar_internal_metadata (
    key character varying NOT NULL,
    value character varying,
    created_at timestamp(6) without time zone NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL
);


--
-- Name: campsites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.campsites (
    id bigint NOT NULL,
    name character varying(100) NOT NULL,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    created_at timestamp(6) without time zone NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL,
    location public.geography(Point,4326) GENERATED ALWAYS AS ((public.st_setsrid(public.st_makepoint(longitude, latitude), 4326))::public.geography) STORED NOT NULL,
    image_url character varying(255),
    CONSTRAINT latitude_range CHECK (((latitude >= ('-90'::integer)::double precision) AND (latitude <= (90)::double precision))),
    CONSTRAINT longitude_range CHECK (((longitude >= ('-180'::integer)::double precision) AND (longitude <= (180)::double precision)))
);


--
-- Name: campsites_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.campsites_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: campsites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.campsites_id_seq OWNED BY public.campsites.id;


--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schema_migrations (
    version character varying NOT NULL
);


--
-- Name: trips; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.trips (
    id bigint NOT NULL,
    name character varying(100) NOT NULL,
    image_url character varying(100) NOT NULL,
    short_description character varying(255) NOT NULL,
    long_description text NOT NULL,
    rating integer NOT NULL,
    created_at timestamp(6) without time zone NOT NULL,
    updated_at timestamp(6) without time zone NOT NULL,
    start_latitude double precision,
    start_longitude double precision,
    end_latitude double precision,
    end_longitude double precision,
    CONSTRAINT rating_range CHECK (((rating >= 1) AND (rating <= 5))),
    CONSTRAINT trips_latitude_range CHECK ((((start_latitude >= ('-90'::integer)::double precision) AND (start_latitude <= (90)::double precision)) AND ((end_latitude >= ('-90'::integer)::double precision) AND (end_latitude <= (90)::double precision)))),
    CONSTRAINT trips_longitude_range CHECK ((((start_longitude >= ('-180'::integer)::double precision) AND (start_longitude <= (180)::double precision)) AND ((end_longitude >= ('-180'::integer)::double precision) AND (end_longitude <= (180)::double precision)))),
    CONSTRAINT trips_route_complete CHECK ((num_nulls(start_latitude, start_longitude, end_latitude, end_longitude) = ANY (ARRAY[0, 4])))
);


--
-- Name: trips_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.trips_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: trips_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.trips_id_seq OWNED BY public.trips.id;


--
-- Name: campsites id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.campsites ALTER COLUMN id SET DEFAULT nextval('public.campsites_id_seq'::regclass);


--
-- Name: trips id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trips ALTER COLUMN id SET DEFAULT nextval('public.trips_id_seq'::regclass);


--
-- Name: ar_internal_metadata ar_internal_metadata_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ar_internal_metadata
    ADD CONSTRAINT ar_internal_metadata_pkey PRIMARY KEY (key);


--
-- Name: campsites campsites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.campsites
    ADD CONSTRAINT campsites_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: trips trips_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trips
    ADD CONSTRAINT trips_pkey PRIMARY KEY (id);


--
-- Name: index_campsites_on_location; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX index_campsites_on_location ON public.campsites USING gist (location);


--
-- Name: index_trips_on_name; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX index_trips_on_name ON public.trips USING btree (name);


--
-- Name: index_trips_on_rating; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX index_trips_on_rating ON public.trips USING btree (rating);


--
-- PostgreSQL database dump complete
--

\unrestrict pxd8oHLLtho3mQOvhDH0YtTxo8abOeHWMA1I3QSnsI8YiMktbS6Pq7EF60nTgbw

SET search_path TO "$user", public;

INSERT INTO "schema_migrations" (version) VALUES
('20261229140000'),
('20261229120000'),
('20261229100000'),
('20260323151459');

