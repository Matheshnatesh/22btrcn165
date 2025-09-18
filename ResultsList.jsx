import React, { useEffect, useState } from 'react';
import { List, ListItem, ListItemText, Button, Stack } from '@mui/material';
import API from '../api';
import StatsDialog from './StatsDialog';

export default function ResultsList(){
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);

  async function load(){
    const res = await API.get('/api/list');
    setData(res.data);
  }
  useEffect(()=>{ load(); const h=()=>load(); window.addEventListener('affordmed:refresh',h); return ()=>window.removeEventListener('affordmed:refresh',h); }, []);

  return (
    <div>
      <List>
        {data.map(r=> (
          <ListItem key={r.shortcode} divider>
            <ListItemText primary={`/${r.shortcode} -> ${r.longUrl}`} secondary={`Clicks: ${r.clicks} • Expires: ${new Date(r.expiresAt).toLocaleString()}`} />
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" onClick={()=>window.open(`http://localhost:4000/${r.shortcode}`,'_blank')}>Open</Button>
              <Button variant="contained" onClick={async()=>{ const res=await API.get(`/api/stats/${r.shortcode}`); setSelected(res.data); }}>Stats</Button>
            </Stack>
          </ListItem>
        ))}
      </List>
      {selected && <StatsDialog data={selected} onClose={()=>setSelected(null)} />}
    </div>
  );
}