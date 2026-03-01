import { gql, useMutation, useQuery } from '@apollo/client';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import StopCircleOutlinedIcon from '@mui/icons-material/StopCircleOutlined';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Toolbar,
  Typography
} from '@mui/material';
import { useMemo, useState } from 'react';

const GET_ALL = gql`
  query {
    companies { id name }
    pickups { id companyId pickupDate status }
    timeEntries { id pickupId startTime endTime }
    invoices { id companyId amount status }
  }
`;

const ADD_COMPANY = gql`mutation($input: AddCompanyInput!){ addCompany(input:$input){id} }`;
const ADD_PICKUP = gql`mutation($input: AddPickupInput!){ addPickup(input:$input){id} }`;
const DONE_PICKUP = gql`mutation($pickupId: ID!){ markPickupDone(pickupId:$pickupId){id status} }`;
const CLOCK_IN = gql`mutation($input: ClockInInput!){ clockIn(input:$input){id} }`;
const CLOCK_OUT = gql`mutation($input: ClockOutInput!){ clockOut(input:$input){id} }`;
const ADD_INVOICE = gql`mutation($input: AddInvoiceInput!){ addInvoice(input:$input){id} }`;
const PAID = gql`mutation($invoiceId: ID!){ markInvoicePaid(invoiceId:$invoiceId){id status} }`;

type Company = { id: string; name: string };
type Pickup = { id: string; companyId: string; pickupDate: string; status: string };
type TimeEntry = { id: string; pickupId: string; startTime: string; endTime: string | null };
type Invoice = { id: string; companyId: string; amount: number; status: string };
type AllData = { companies: Company[]; pickups: Pickup[]; timeEntries: TimeEntry[]; invoices: Invoice[] };

function StatusChip({ status }: { status: string }) {
  const color = status === 'DONE' || status === 'PAID' ? 'success' : 'warning';
  return <Chip size="small" label={status} color={color} />;
}

const twoColSx = {
  display: 'grid',
  gap: 2,
  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }
};

const statGridSx = {
  display: 'grid',
  gap: 2,
  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }
};

export function App() {
  const [companyName, setCompanyName] = useState('');
  const [pickupCompanyId, setPickupCompanyId] = useState('1');
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().slice(0, 10));
  const [clockPickupId, setClockPickupId] = useState('1');
  const [clockOutId, setClockOutId] = useState('1');
  const [invoiceCompanyId, setInvoiceCompanyId] = useState('1');
  const [invoiceAmount, setInvoiceAmount] = useState('100');
  const [info, setInfo] = useState('Ready');

  const { data, loading, error, refetch } = useQuery<AllData>(GET_ALL);
  const [addCompany, addCompanyState] = useMutation(ADD_COMPANY);
  const [addPickup, addPickupState] = useMutation(ADD_PICKUP);
  const [donePickup] = useMutation(DONE_PICKUP);
  const [clockIn, clockInState] = useMutation(CLOCK_IN);
  const [clockOut, clockOutState] = useMutation(CLOCK_OUT);
  const [addInvoice, addInvoiceState] = useMutation(ADD_INVOICE);
  const [markPaid] = useMutation(PAID);

  const openPickups = useMemo(() => data?.pickups?.filter((p) => p.status !== 'DONE').length ?? 0, [data]);
  const openInvoices = useMemo(() => data?.invoices?.filter((i) => i.status !== 'PAID').length ?? 0, [data]);

  async function createCompany() {
    if (!companyName.trim()) return;
    await addCompany({ variables: { input: { name: companyName } } });
    setCompanyName('');
    setInfo('Company added');
    await refetch();
  }

  async function createPickup() {
    await addPickup({ variables: { input: { companyId: pickupCompanyId, pickupDate } } });
    setInfo('Pickup created');
    await refetch();
  }

  async function startTime() {
    await clockIn({ variables: { input: { pickupId: clockPickupId, startTime: new Date().toISOString() } } });
    setInfo('Clock-in saved');
    await refetch();
  }

  async function stopTime() {
    await clockOut({ variables: { input: { timeEntryId: clockOutId, endTime: new Date().toISOString() } } });
    setInfo('Clock-out saved');
    await refetch();
  }

  async function createInvoice() {
    await addInvoice({ variables: { input: { companyId: invoiceCompanyId, amount: Number(invoiceAmount) } } });
    setInfo('Invoice created');
    await refetch();
  }

  return (
    <Box>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Waste Management Dashboard</Typography>
          <Chip label="MVP" color="secondary" size="small" />
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Stack spacing={2} sx={{ mb: 2 }}>
          <Alert severity={error ? 'error' : 'info'}>
            {error ? 'Backend/API error. Check Spring app logs.' : `${info}${loading ? ' • Loading...' : ''}`}
          </Alert>

          <Box sx={statGridSx}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">Companies</Typography>
              <Typography variant="h4">{data?.companies?.length ?? 0}</Typography>
            </Paper>
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">Open Pickups</Typography>
              <Typography variant="h4">{openPickups}</Typography>
            </Paper>
            <Paper sx={{ p: 2 }}>
              <Typography variant="body2" color="text.secondary">Open Invoices</Typography>
              <Typography variant="h4">{openInvoices}</Typography>
            </Paper>
          </Box>
        </Stack>

        <Box sx={twoColSx}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Companies</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField fullWidth label="Company name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                <Button variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={createCompany} disabled={addCompanyState.loading}>Add</Button>
              </Stack>
              <Table size="small" sx={{ mt: 2 }}>
                <TableHead>
                  <TableRow><TableCell>ID</TableCell><TableCell>Name</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {data?.companies?.map((c) => (
                    <TableRow key={c.id}><TableCell>{c.id}</TableCell><TableCell>{c.name}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Pickups</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField label="Company ID" value={pickupCompanyId} onChange={(e) => setPickupCompanyId(e.target.value)} />
                <TextField label="Pickup Date" type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} InputLabelProps={{ shrink: true }} />
                <Button variant="contained" startIcon={<AddCircleOutlineIcon />} onClick={createPickup} disabled={addPickupState.loading}>Create</Button>
              </Stack>
              <Table size="small" sx={{ mt: 2 }}>
                <TableHead>
                  <TableRow><TableCell>ID</TableCell><TableCell>Company</TableCell><TableCell>Date</TableCell><TableCell>Status</TableCell><TableCell /></TableRow>
                </TableHead>
                <TableBody>
                  {data?.pickups?.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.id}</TableCell>
                      <TableCell>{p.companyId}</TableCell>
                      <TableCell>{p.pickupDate}</TableCell>
                      <TableCell><StatusChip status={p.status} /></TableCell>
                      <TableCell>
                        {p.status !== 'DONE' && (
                          <Button size="small" variant="outlined" startIcon={<CheckCircleOutlineIcon />} onClick={() => donePickup({ variables: { pickupId: p.id } }).then(() => refetch())}>Done</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Time Tracking</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField label="Pickup ID" value={clockPickupId} onChange={(e) => setClockPickupId(e.target.value)} />
                <Button variant="contained" color="secondary" startIcon={<PlayArrowOutlinedIcon />} onClick={startTime} disabled={clockInState.loading}>Clock In</Button>
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 1 }}>
                <TextField label="Time Entry ID" value={clockOutId} onChange={(e) => setClockOutId(e.target.value)} />
                <Button variant="outlined" startIcon={<StopCircleOutlinedIcon />} onClick={stopTime} disabled={clockOutState.loading}>Clock Out</Button>
              </Stack>
              <Table size="small" sx={{ mt: 2 }}>
                <TableHead>
                  <TableRow><TableCell>ID</TableCell><TableCell>Pickup</TableCell><TableCell>Start</TableCell><TableCell>End</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {data?.timeEntries?.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>{t.id}</TableCell>
                      <TableCell>{t.pickupId}</TableCell>
                      <TableCell>{new Date(t.startTime).toLocaleString()}</TableCell>
                      <TableCell>{t.endTime ? new Date(t.endTime).toLocaleString() : '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Invoices</Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField label="Company ID" value={invoiceCompanyId} onChange={(e) => setInvoiceCompanyId(e.target.value)} />
                <TextField label="Amount" type="number" value={invoiceAmount} onChange={(e) => setInvoiceAmount(e.target.value)} />
                <Button variant="contained" startIcon={<DescriptionOutlinedIcon />} onClick={createInvoice} disabled={addInvoiceState.loading}>Create</Button>
              </Stack>
              <Table size="small" sx={{ mt: 2 }}>
                <TableHead>
                  <TableRow><TableCell>ID</TableCell><TableCell>Company</TableCell><TableCell>Amount</TableCell><TableCell>Status</TableCell><TableCell /></TableRow>
                </TableHead>
                <TableBody>
                  {data?.invoices?.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell>{i.id}</TableCell>
                      <TableCell>{i.companyId}</TableCell>
                      <TableCell>{i.amount}</TableCell>
                      <TableCell><StatusChip status={i.status} /></TableCell>
                      <TableCell>
                        {i.status !== 'PAID' && (
                          <Button size="small" variant="outlined" onClick={() => markPaid({ variables: { invoiceId: i.id } }).then(() => refetch())}>Mark Paid</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Box>
      </Container>
    </Box>
  );
}
