import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import SummaryChart from "../components/SummaryChart";
import MetricList from "../components/MetricList";
import { getAggregate, getEntries } from "../api";
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import AddIcon from '@mui/icons-material/Add';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';

export default function ReportsPage() {
  const [period] = useState("day");
  const [range, setRange] = useState("beginning");
  const [from, setFrom] = useState(dayjs().subtract(3, "year").startOf("year").toISOString());
  const [to, setTo] = useState(dayjs().endOf("day").add(1, "millisecond").toISOString());

  const [rows, setRows] = useState([]);
  const [_totals, setTotals] = useState(null);
  const [_loading, setLoading] = useState(false);

  const [entries, setEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  // rangos predeterminados
  const computeRangeDates = (value) => {
    const now = dayjs();
    const endOfToday = now.endOf("day").add(1, "millisecond").toISOString();

    switch (value) {
      case "beginning":
        return {
          from: now.subtract(3, "year").startOf("year").toISOString(),
          to: endOfToday,
        };
      case "year":
        return {
          from: now.startOf("year").toISOString(),
          to: now.endOf("year").add(1, "millisecond").toISOString(),
        };
      case "30d":
        return {
          from: now.subtract(30, "day").startOf("day").toISOString(),
          to: endOfToday,
        };
      case "7d":
        return {
          from: now.subtract(7, "day").startOf("day").toISOString(),
          to: endOfToday,
        };
      default:
        return {
          from: now.subtract(3, "year").startOf("year").toISOString(),
          to: endOfToday,
        };
    }
  };

  const applyRange = (value) => {
    setRange(value);
    const { from: newFrom, to: newTo } = computeRangeDates(value);
    setFrom(newFrom);
    setTo(newTo);
  };

  // agregado
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await getAggregate({ period, from, to });
        setRows(res.buckets || []);
        setTotals(res.totals || null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [period, from, to]);

  // cargar resultados
  useEffect(() => {
    (async () => {
      setLoadingEntries(true);
      try {
        // trae lista
        const list = await getEntries({ from, to });

        // orden por fecha
        list.sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf());

        setEntries(list);
        console.log("[Results] setEntries:", list.length);
      } catch (e) {
        console.error("[Results] error:", e);
        setEntries([]);
      } finally {
        setLoadingEntries(false);
      }
    })();
  }, [from, to]);

  const chartData = useMemo(() => rows.map((r) => ({ bucket: r.bucket, value: r.calories })), [rows]);

  const _listData = useMemo(
    () =>
      rows
        .slice()
        .sort((a, b) => dayjs(b.bucket).valueOf() - dayjs(a.bucket).valueOf())
        .map((r) => ({ date: r.bucket, value: r.calories })),
    [rows]
  );

  return (
    <Box sx={{ minHeight: '90vh', pb: 8, bgcolor: 'background.default' }}>
  <Box className="page-shell" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1100, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', my: 1 }}>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
            Weight
          </Typography>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select value={range} onChange={(e) => applyRange(e.target.value)}>
              <MenuItem value="beginning">From beginning</MenuItem>
              <MenuItem value="year">This year</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="7d">Last 7 days</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <SummaryChart data={chartData} title="Weight" showSubtitle={false} />

        <Box component="section" sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
              Results
            </Typography>
            <IconButton onClick={() => alert('Add entry (demo)')} size="small" aria-label="Add result">
              <AddIcon />
            </IconButton>
          </Box>

          {loadingEntries ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={18} />
              <Typography variant="body2">Loading…</Typography>
            </Box>
          ) : entries.length === 0 ? (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              No results in this range.
            </Typography>
          ) : (
            <List>
              {entries.map((e) => {
                const when = dayjs(e.loggedAt);
                const label = when.format('MMM DD, YYYY');

                const num = Number(e.calories);
                const value = Number.isFinite(num) ? `${num.toFixed(2)} cal` : `${e.calories} cal`;

                return (
                  <ListItem key={e.id} disableGutters>
                    <Paper sx={{ width: '100%', p: 1, display: 'flex', justifyContent: 'space-between', bgcolor: 'surface' }} elevation={0}>
                      <ListItemText primary={label} primaryTypographyProps={{ variant: 'body2', color: 'text.primary' }} />
                      <Typography variant="body2" sx={{ color: 'text.primary' }}>{value}</Typography>
                    </Paper>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Box>
      </Box>
    </Box>
  );
}
