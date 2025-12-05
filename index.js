const { faker } = require('@faker-js/faker');
const express =require('express');
const app=express();
const port=8080;
const path=require('path');
const mysql = require('mysql2');
const { get } = require('http');
const methodOverride = require('method-override');
const {v4: uuid } = require('uuid');

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));

app.use(methodOverride("_method"));

app.use(express.json());
app.use(express.urlencoded({extended:true})); //parse form data

//create the connection to database
const connection=mysql.createConnection({
  host: 'localhost',
  user : 'root',
  database: 'My_app',
  password: 'Sandy@123'
});

 let  getRandomUser = ()=> {
  return [   //errorrrrrrrrrrrrrrrrr
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password()
  ]
};


//Create Query
let q="INSERT INTO users (id,username,email,password) VALUES ?";
let data=[];
for(i=1;i<=1;i++){
  data.push(getRandomUser());    //100 fake users
}

try{
  connection.query(q,[data],(err,result)=>{
    if(err) throw err;
    console.log(result);
  });
}catch(err){
  console.log(err);
}

//connection.end();


//show number of user in Database
app.get('/',(req,res)=>{
  let q='SELECT count(*) FROM users';
  try{
    connection.query(q,(err,result)=>{
    if(err) throw err;
    let count=result[0]["count(*)"];
    res.render("home.ejs",{ count });
  });
}catch(err){
  console.log(err);
  res.send("some error in DB");
  }
});

// fetch & show (id,name,email,pass) of all the users present in table

app.get('/user',(req,res)=>{
  let q="SELECT * FROM users";
  try{
    connection.query(q,(err,users)=>{
    if(err) throw err;
    // console.log(result);
    // res.send(result)
    res.render("show.ejs",{users});
  });
}catch(err){
  console.log(err);
  res.send(err);
  res.send("some error in DB");
  }
});

//Edit Route

//implement get-/user/:id/edit__to get form data to edit the user name

app.get('/user/:id/edit',(req,res)=>{
  let {id}=req.params;
  let q=`SELECT * FROM users WHERE id='${id}'`;
  try{
    connection.query(q,(err,result)=>{
    if(err) throw err;
    let user=result[0];
    console.log(user);
    res.render("edit.ejs",{user});
  });
}catch(err){
  console.log(err);
  res.send("some error in DB");
  }
});

//Implement PATCH-/user/:id__To edit username if correct password is entered
app.patch('/user/:id',(req,res)=>{
  let {id}=req.params;
  let {password: formPass, username: newUsername} = req.body;
  let q=`SELECT * FROM users WHERE id='${id}'`;
  try{
    connection.query(q,(err,result)=>{
    if(err) throw err;
    let user=result[0];
    if(formPass != user.password){
      res.send("WRONG PASSWORD!");
    }else{
      let q2=`UPDATE users SET username='${newUsername}' WHERE id='${id}'`;
      connection.query(q2,(err,result)=>{
      if(err) throw err;
      res.redirect("/user");
      });
    }
  });
}catch(err){
  console.log(err);
  res.send("some error in DB");
  }
});

//Add route

//get - to serve the form
app.get("/user/newUser",(req,res)=>{
  res.render("newUser.ejs");
});
//post - to add a user in table of DB
app.post("/user",(req,res)=>{
  let id=uuid();
  let {username,email,password} = req.body;
  let q=`INSERT INTO users (id,username,email,password) VALUES '${id}','${username}','${email}','${password}'`;
  try{
    connection.query(q,(err,result)=>{
    if(err) throw err;
    // let user=data.unshift({id,username,email});
    // console.log(user);
    res.send("user Added");
  });
}catch(err){
  console.log(err);
  res.send("some error in DB");
  }
});


//DELETE- to delete user
app.delete("/user/:id",(req,res)=>{
  let {id}=req.params;
  data=data.filter((u)=>id!==u.id);
  res.send("deleted");
});

app.listen(port,(req,res)=>{
  console.log("server is Listening..!");
});

