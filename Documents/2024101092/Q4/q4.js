db.accounts.insertOne({account_id : 987654},{limit : 9000}, {products: ['sports','books']})
// {
//     acknowledged: true,
//     insertedId: ObjectId('67cef31e25603d3ff076c4e6')
//   }
  
db.customers.insertMany([
    {
      username: 'ram123',
      name: 'Ram',
      address: '101 Krishna Street\nAyodhya, UP 224123',
      birthdate: ISODate('1985-07-21T05:30:00.000Z'),
      email: 'ram123@gmail.com',
      active: true,
      accounts: [100001, 100002, 100003],
      tier_and_details: {
        'tier_1': {
          tier: 'Gold',
          active: true,
          benefits: ['priority service', 'free ATM withdrawals']
        }
      }
    },
    {
      username: 'shyam456',
      name: 'Shyam',
      address: '202 Govind Nagar\nMathura, UP 281001',
      birthdate: ISODate('1990-11-12T08:45:00.000Z'),
      email: 'shyam456@yahoo.com',
      active: false,
      accounts: [200001, 200002],
      tier_and_details: {
        'tier_2': {
          tier: 'Silver',
          active: true,
          benefits: ['discounted hotel stays']
        }
      }
    },
    {
      username: 'gopal789',
      name: 'Gopal',
      address: '303 Balaji Street\nVrindavan, UP 281121',
      birthdate: ISODate('1995-05-10T10:15:00.000Z'),
      email: 'gopal789@hotmail.com',
      active: true,
      accounts: [300001, 300002, 300003, 300004],
      tier_and_details: {
        'tier_3': {
          tier: 'Platinum',
          active: true,
          benefits: ['airport lounge access', 'free travel insurance']
        }
      }
    },
    {
      username: 'mahant999',
      name: 'Mahant',
      address: '404 Shiv Mandir Road\nHaridwar, UK 249401',
      birthdate: ISODate('1980-02-28T06:20:00.000Z'),
      email: 'mahant999@rediffmail.com',
      active: true,
      accounts: [400001],
      tier_and_details: {
        'tier_4': {
          tier: 'Bronze',
          active: false,
          benefits: ['cashback rewards']
        }
      }
    },
    {
      username: 'saketh555',
      name: 'Saketh',
      address: '505 Hanuman Gali\nVaranasi, UP 221001',
      birthdate: ISODate('1993-09-05T12:00:00.000Z'),
      email: 'saketh555@outlook.com',
      active: false,
      accounts: [500001, 500002],
      tier_and_details: {
        'tier_5': {
          tier: 'Gold',
          active: true,
          benefits: ['personalized banking services', 'dedicated relationship manager']
        }
      }
    }
  ]);
//   {
//     acknowledged: true,
//     insertedIds: {
//       '0': ObjectId('67cef47725603d3ff076c4e7'),
//       '1': ObjectId('67cef47725603d3ff076c4e8'),
//       '2': ObjectId('67cef47725603d3ff076c4e9'),
//       '3': ObjectId('67cef47725603d3ff076c4ea'),
//       '4': ObjectId('67cef47725603d3ff076c4eb')
//     }
//   }
  
db.transactions.find({ transaction_count: 65 })

    //   OUTPUT FOR Q3 {
    //     _id: ObjectId('5ca4bbc1a2dd94ee58161cf5'),
    //     account_id: 304914,
    //     transaction_count: 65,
    //     bucket_start_date: ISODate('1985-04-14T00:00:00.000Z'),
    //     bucket_end_date: ISODate('2016-12-29T00:00:00.000Z'),
    //     transactions: [
    //       {
    //         date: ISODate('2006-06-05T00:00:00.000Z'),
    //         amount: 1233,
    //         transaction_code: 'sell',
    //         symbol: 'bb',
    //         price: '21.90478761777787752862423076294362545013427734375',
    //         total: '27008.60313272012299279367653'
    //       },
    //       {
    //         date: ISODate('2014-02-19T00:00:00.000Z'),
    //         amount: 9926,
    //         transaction_code: 'buy',
    //         symbol: 'sap',
    //         price: '76.2938585631470544967669411562383174896240234375',
    //         total: '757292.8400977976629349086579'
    //       },
    //       {
    //         date: ISODate('2009-08-28T00:00:00.000Z'),
    //         amount: 4386,
    //         transaction_code: 'sell',
    //         symbol: 'sap',
    //         price: '44.540873694141595251494436524808406829833984375',
    //         total: '195356.2720225050367730545986'
    //       },
    //       {
    //         date: ISODate('2006-06-19T00:00:00.000Z'),
    //         amount: 2219,
    //         transaction_code: 'buy',
    //         symbol: 'sap',
    //         price: '46.8894753866718616563957766629755496978759765625',
    //         total: '104047.7458830248610155422284'
    //       },
    //       {
    //         date: ISODate('2009-05-07T00:00:00.000Z'),
    //         amount: 793,
    //         transaction_code: 'sell',
    //         symbol: 'bb',
    //         price: '73.0526308754019026991954888217151165008544921875',
    //         total: '57930.73628419370884046202264'
    //       },
    //       {
    //         date: ISODate('2011-03-02T00:00:00.000Z'),
    //         amount: 2153,
    //         transaction_code: 'buy',
    //         symbol: 'sap',
    //         price: '55.38835577209284366517749731428921222686767578125',
    //         total: '119251.1299773158924111271517'
    //       },
    //       {
    //         date: ISODate('2011-12-16T00:00:00.000Z'),
    //         amount: 7546,
    //         transaction_code: 'buy',
    //         symbol: 'sap',
    //         price: '50.4617870901297322916434495709836483001708984375',
    //         total: '380784.6453821189598727414705'
    //       }
db.transactions.count({ account_id: { $exists: true } }) //1746
db.transactions.updateOne(
    { account_id: 765101},  
    { $set: { account_id: 765198  } },  
    )
db.accounts.updateOne(
        { account_id: 765101},  
        { $set: { account_id: 765198  } },  
        )
   // {
        //     acknowledged: true,
        //     insertedId: null,
        //     matchedCount: 1,
        //     modifiedCount: 1,
        //     upsertedCount: 0
        //   } output for Q4
          

     


    