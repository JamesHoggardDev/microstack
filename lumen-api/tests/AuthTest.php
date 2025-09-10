<?php

class AuthTest extends TestCase
{
  public function test_register_and_login(){
    $payload = ['name'=>'Alice','email'=>'alice@example.com','password'=>'secret12'];
    $this->post('/api/register', $payload)->seeStatusCode(201);
    $this->post('/api/login', ['email'=>$payload['email'],'password'=>$payload['password']])
         ->seeStatusCode(200)
         ->seeJsonStructure(['token']);
  }
}
