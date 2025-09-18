import React, { useState } from 'react';
import { TextField, Button, Stack, Typography } from '@mui/material';
import API from '../api';

export default function ShortenForm(){
  const [inputs, setInputs] = useState([{ longUrl:'', validity:30, customCode:'' }]);
  const [error, setError] = useState('');

  function handleChange(i, field, val){
    const next = [...inputs]; next[i][field]=val; setInputs(next);
  }

  function addRow(){ if(inputs.length < 5) setInputs([...inputs, { longUrl:'', validity:30, customCode:'' }]); }
  function removeRow(i){ setInputs(inputs.filter((_,idx)=>idx!==i)); }

  async function submitAll(){
    setError('');
    try{
      for(const it of inputs){
        if(!it.longUrl || !/^https?:\/\//.test(it.longUrl)) throw new Error('Each URL must be valid http(s) URL');
        if(it.validity && (!Number.isInteger(Number(it.validity)) || Number(it.validity) < 1)) throw new Error('Validity must be integer minutes');
      }
      for(const it of inputs){
        await API.post('/api/shorten', { longUrl: it.longUrl, customCode: it.customCode || undefined, validityMinutes: Number(it.validity) || 30 });
      }
      window.dispatchEvent(new Event('affordmed:refresh'));
    }catch(e){ setError(e.response?.data?.error || e.message); }
  }

  return (
    <Stack spacing={2}>
      <Typography>Shorten up to 5 URLs</Typography>
      {inputs.map((it,i)=> (
        <Stack key={i} direction="row" spacing={1}>
          <TextField fullWidth label="Long URL" value={it.longUrl} onChange={e=>handleChange(i,'longUrl',e.target.value)} />
          <TextField sx={{width:120}} label="Validity (min)" value={it.validity} onChange={e=>handleChange(i,'validity',e.target.value)} />
          <TextField sx={{width:160}} label="Shortcode (opt)" value={it.customCode} onChange={e=>handleChange(i,'customCode',e.target.value)} />
          {i>0 && <Button variant="outlined" onClick={()=>removeRow(i)}>Remove</Button>}
        </Stack>
      ))}
      <Stack direction="row" spacing={1}>
        <Button variant="contained" onClick={submitAll}>Create Short Links</Button>
        <Button variant="text" onClick={addRow} disabled={inputs.length>=5}>Add URL</Button>
      </Stack>
      {error && <Typography color="error">{error}</Typography>}
    </Stack>
  );
}