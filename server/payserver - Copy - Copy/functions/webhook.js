// const stripeAPI = require('../stripe');
// const {handleCreateTransaction} = require('../firebase/utils');
// require('dotenv').config;

// // exports.handler = async function (event, context) {
// exports.handler = async function ({ path, httpMethod, headers, queryStringParameters, body }, res) {

//     // const { path, httpMethod, headers, queryStringParameters, body } = event;
//     // if(httpMethod == "POST"){
//     // const sig = req.headers['stripe-signature'];
//     const sig = headers["stripe-signature"];
//     let eventT;
  
//     var endpointSecret = process.env.STRIPE_WEBHOOK_SECRET_OLD;
//     // var headerss = JSON.parse(headers);
//     console.log(body)
//     try{
//        eventT = stripeAPI.webhooks.constructEvent(body, sig, endpointSecret);
//         // eventT = stripeAPI.webhooks.constructEvent(
//         //   body,
//         //   sig,
//         //   process.env.STRIPE_WEBHOOK_SECRET
//         //   );
//           // req['rawBody'], sig, process.env.STRIPE_WEBHOOK_SECRET);

//     } catch(error){
//       return {
//         statusCode: 200,
//         headers: {
//           "Content-Type": "application/json",
//           "Access-Control-Allow-Origin": "*",
//           "Access-Control-Allow-Methods": "*",
//           "Access-Control-Allow-Headers": "*",
//         },
//         body: JSON.stringify({
//           path,
//           httpMethod,
//           queryStringParameters,
//           headers,
//           // something: JSON.stringify(body),
//           body: JSON.stringify({error: `webhook error ${error.message}` }),
//         }),
//       };
//         // return {
//         //     statusCode: 400,
//         //     body: JSON.stringify({error: `webhook error ${error.message}` }),
//         //     headers: {
//         //       "access-control-allow-origin": "*",
//         //     },
//         //   };

//         // return res.status(400).send(`webhook error ${error.message}`);
//     }

//     if(eventT.type === 'checkout.session.completed') {
//         const session = eventT.data.object;
//         // const sessionResult = await handleCreateTransaction(session);
//         if(session){
//             console.log('Event data', session);

//             stripeAPI.checkout.sessions.listLineItems(
//                 `${session.id}`,
//                 { limit: 5 },
//                 function(err, lineItems) {
//                   console.log(lineItems.data)
//                   handleCreateTransaction(session,lineItems.data);
//                 }
//               );
//             }
//         }
//         return {
//           statusCode: 200,
//           headers: {
//             "Content-Type": "application/json",
//             "Access-Control-Allow-Origin": "*",
//             "Access-Control-Allow-Methods": "*",
//             "Access-Control-Allow-Headers": "*",
//           },
//           body: JSON.stringify({
//             path,
//             httpMethod,
//             queryStringParameters,
//             headers,
//             body: JSON.stringify({ message: "YES" }),
//           }),
//         };
//         // return {
//         //     statusCode: 200,
//         //     body: JSON.stringify({ message: "YES" }),
//         //     headers: {
//         //       "access-control-allow-origin": "*",
//         //     },
//         //   };
//     // return res.status(200).end();
//   // }
//   // else {
//   //   return {
//   //     statusCode: 200,
//   //     headers: {
//   //       "Content-Type": "application/json",
//   //       "Access-Control-Allow-Origin": "*",
//   //       "Access-Control-Allow-Methods": "*",
//   //       "Access-Control-Allow-Headers": "*",
//   //     },
//   //     body: JSON.stringify({
//   //       path,
//   //       httpMethod,
//   //       queryStringParameters,
//   //       headers,
//   //       body: JSON.stringify({error: 'Non POST request'}),
//   //     }),
//   //   };
//   // }
// }
const stripe = require('stripe')(process.env.STRIPE_SK_TEST);
const {handleCreateTransaction, testTransactionCreate} = require('../firebase/utils');


exports.handler = async ({ body, headers }) => {
  try {
    // check the webhook to make sure it’s valid
    const stripeEvent = stripe.webhooks.constructEvent(
      body,
      headers['stripe-signature'],
      process.env.STRIPE_WEBHOOK_SECRET
      );
      // process.env.STRIPE_WEBHOOK_SECRET_OLD

    // only do stuff if this is a successful Stripe Checkout purchase
        if(stripeEvent.type === 'checkout.session.completed') {
        const session = stripeEvent.data.object;
        // const sessionResult = await handleCreateTransaction(session);
        if(session){
            console.log('Event data', session);
            const {line_items} = await stripe.checkout.sessions.retrieve( `${session.id}`, { expand: ['line_items'], } );
            // stripe.checkout.sessions.listLineItems(
            //     `${session.id}`,
            //     { limit: 5 },
            //     async function(err, lineItems) {
            //       // console.log(lineItems.data)
            //       await handleCreateTransaction(session,lineItems.data);
            //     }
            //     );
            if(line_items){
              await handleCreateTransaction(session,line_items.data);}
              return {
                statusCode: 200,
                body: JSON.stringify({ received: "good" }),
              };
            }
        }
        return {
          statusCode: 200,
          body: JSON.stringify({ received: true }),
        };
  } catch (err) {
    console.log(`Stripe webhook failed with ${err}`);

    return {
      statusCode: 400,
      body: `Webhook Error: ${err.message}`,
    };
  }
};