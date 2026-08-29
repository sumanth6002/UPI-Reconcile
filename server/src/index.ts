import { createApp } from './app';

const PORT = process.env.PORT || 5000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`===========================================`);
  console.log(`🚀 UPI Reconcile Server is running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔗 Reconcile API: http://localhost:${PORT}/api/reconcile`);
  console.log(`===========================================`);
});
