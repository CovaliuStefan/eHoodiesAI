const stripeAPI = require('../stripe');
const {handleFetchProducts} = require('../firebase/utils');
require('dotenv').config;


exports.handler = async function (event, context) {

    const { path, httpMethod, headers, queryStringParameters } = event;
    if(httpMethod == "POST"){
    var body = JSON.parse(event["body"]);
    const domainUrl = process.env.WEB_APP_URLL;
    const { line_items, customer_email } = body;
    // try {
    //   const list = JSON.parse(body);
    //   console.log("YESS")
    //   console.log(list)
    // } catch (error) {
    //   console.log(body)
    //   console.error(error);
    // }
    console.log(line_items) // example of line_items: {40uv5dAPPRbYuToJkPJ9:1,HHWPVJC2n9JWCIJ1i6Rm:1}
    if(!line_items) {
        console.log("error no items or email")
        return {
          statusCode: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*",
          },
          body: JSON.stringify({
            path,
            httpMethod,
            queryStringParameters,
            headers,
            body: JSON.stringify({error: 'missing required session parameters (line_items)' }), // nu vede line items
            // body: JSON.stringify({line_items: line_items}), // nu vede line items
            // body: JSON.stringify({body: bodyjson }), // nu vede line items
          }),
        };
        // return {
        //     statusCode: 400,
        //     headers: {
        //       'Access-Control-Allow-Origin': '*',
        //       'Access-Control-Allow-Headers': 'Content-Type',
        //       'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE'
        //     },
        //     body: JSON.stringify({error: 'missing required session parameters' }),
        //   };

        // return res.status(400).json({error: 'missing required session parameters' });
    }
    if(!customer_email) {
        console.log("error no items or email")
        return {
          statusCode: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*",
          },
          body: JSON.stringify({
            path,
            httpMethod,
            queryStringParameters,
            headers,
            body: JSON.stringify({error: 'missing required session parameters (customer_email)' }),
          }),
        };
        // return {
        //     statusCode: 400,
        //     headers: {
        //       'Access-Control-Allow-Origin': '*',
        //       'Access-Control-Allow-Headers': 'Content-Type',
        //       'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE'
        //     },
        //     body: JSON.stringify({error: 'missing required session parameters' }),
        //   };

        // return res.status(400).json({error: 'missing required session parameters' });
    }
    const cartIDs = Object.keys(line_items)
    const filters={
        "id":{"operator":"in","value":cartIDs}
    }
    const itemsResult = await handleFetchProducts(filters)
    const itemsToStripe = itemsResult.map(item => {
        return {
            quantity: line_items[item.id],
            price_data: {
                currency: 'usd',
                unit_amount: item.price * 100, //in cents
                product_data: {
                    name: item.name,
                }
            }
        }
    })
    if(!itemsToStripe.length){
        console.log("error no items")
        return {
          statusCode: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*",
          },
          body: JSON.stringify({
            path,
            httpMethod,
            queryStringParameters,
            headers,
            body: JSON.stringify({error: 'missing required session parameters (itemsToStripe)' }),
          }),
        };
        // return {
        //     statusCode: 400,
        //     headers: {
        //       'Access-Control-Allow-Origin': '*',
        //       'Access-Control-Allow-Headers': 'Content-Type',
        //       'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE'
        //     },
        //     body: JSON.stringify({error: 'missing required session parameters' }),
        //   };

        // return res.status(400).json({error: 'missing required session parameters' });
    }
    let session; 
    
    try {
        session = await stripeAPI.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: itemsToStripe,
            customer_email,
            success_url: `${domainUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${domainUrl}/canceled`,
            shipping_address_collection: {allowed_countries: ['RO','GB','US']},
            shipping_options: [
                {
                  shipping_rate_data: {
                    type: 'fixed_amount',
                    fixed_amount: {
                      amount: 1500,
                      currency: 'usd',
                    },
                    display_name: 'Next day air',
                    // Delivers in exactly 1 business day
                    delivery_estimate: {
                      minimum: {
                        unit: 'business_day',
                        value: 1,
                      },
                      maximum: {
                        unit: 'business_day',
                        value: 1,
                      },
                    }
                  }
                },
              ],
        });
        return {
          statusCode: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*",
          },
          body: JSON.stringify({
            path,
            httpMethod,
            queryStringParameters,
            headers,
            body: JSON.stringify({ sessionId: session.id }),
            sessionId: session.id,
          }),
        };
        // return {
        //     statusCode: 200,
        //     headers: {
        //       'Access-Control-Allow-Origin': '*',
        //       'Access-Control-Allow-Headers': 'Content-Type',
        //       'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE'
        //     },
        //     body: JSON.stringify({ sessionId: session.id }),
        //   };

        // res.status(200).json({ sessionId: session.id });
    } catch (error) {
        console.log(error)
        return {
          statusCode: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*",
          },
          body: JSON.stringify({
            path,
            httpMethod,
            queryStringParameters,
            headers,
            body: JSON.stringify({error: 'an error occured, unable to create session'}),
          }),
        };
        // return {
        //     statusCode: 400,
        //     headers: {
        //       'Access-Control-Allow-Origin': '*',
        //       'Access-Control-Allow-Headers': 'Content-Type',
        //       'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE'
        //     },
        //     body: JSON.stringify({error: 'an error occured, unable to create session'}),
        //   };

        // res.status(400).json({error: 'an error occured, unable to create session'});
    }
  }
  else {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({
        path,
        httpMethod,
        queryStringParameters,
        headers,
        body: JSON.stringify({error: 'Non POST request'}),
      }),
    };
  }
}
