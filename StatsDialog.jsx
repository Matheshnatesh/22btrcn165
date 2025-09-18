import React from 'react';
import { Dialog, DialogTitle, DialogContent, List, ListItem, ListItemText } from '@mui/material';

export default function StatsDialog({ data, onClose }){
  return (
    <Dialog open={!!data} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Stats — {data?.shortcode}</DialogTitle>
      <DialogContent>
        <div>Original URL: {data?.longUrl}</div>
        <div>Created: {new Date(data?.createdAt).toLocaleString()}</div>
        <div>Expires: {new Date(data?.expiresAt).toLocaleString()}</div>
        <h4>Clicks ({data?.clicks?.length || 0})</h4>
        <List>
          {data?.clicks?.map((c,idx)=>(
            <ListItem key={idx}><ListItemText primary={new Date(c.ts).toLocaleString()} secondary={`${c.source} • ${c.geo}`} /></ListItem>
          ))}
        </List>
      </DialogContent>
    </Dialog>
  );
}