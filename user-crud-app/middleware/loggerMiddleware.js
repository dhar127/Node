// Custom Logger Middleware
// Logs: HTTP method, URL, Timestamp, Status code

const loggerMiddleware = (req, res, next) => {
  // Capture start time
  const startTime = Date.now();
  
  // Get timestamp
  const timestamp = new Date().toISOString();
  
  // Log request details
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📥 INCOMING REQUEST`);
  console.log(`   Method    : ${req.method}`);
  console.log(`   URL       : ${req.originalUrl}`);
  console.log(`   Timestamp : ${timestamp}`);
  
  // Capture response finish to log status code
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    // Determine status emoji based on status code
    let statusEmoji = '✅';
    if (statusCode >= 400 && statusCode < 500) {
      statusEmoji = '⚠️';
    } else if (statusCode >= 500) {
      statusEmoji = '❌';
    }
    
    console.log(`📤 RESPONSE`);
    console.log(`   Status    : ${statusEmoji} ${statusCode}`);
    console.log(`   Duration  : ${duration}ms`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  });
  
  next();
};

module.exports = loggerMiddleware;
