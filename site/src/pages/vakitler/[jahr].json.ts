import type { APIRoute, GetStaticPaths } from 'astro';

const dateien = import.meta.glob<{ default: unknown }>('../../data/vakitler/*.json', { eager: true });

export const getStaticPaths: GetStaticPaths = () =>
  Object.entries(dateien).map(([pfad, mod]) => ({
    params: { jahr: pfad.match(/(\d{4})\.json$/)![1] },
    props: { daten: mod.default },
  }));

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props.daten), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
