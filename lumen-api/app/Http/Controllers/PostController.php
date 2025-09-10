<?php
namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redis;

class PostController extends Controller
{
  private function keyAll(){ return 'posts:all'; }
  private function keyOne($id){ return "posts:$id"; }

  public function index(){
    $k = $this->keyAll();
    if ($cached = Redis::get($k)) {
      return response($cached, 200)->header('Content-Type','application/json');
    }
    $posts = Post::with('user:id,name')->orderBy('id','desc')->get();
    $json = $posts->toJson();
    Redis::setex($k, 60, $json);
    return response()->json($posts);
  }

  public function show($id){
    $k = $this->keyOne($id);
    if ($cached = Redis::get($k)) {
      return response($cached, 200)->header('Content-Type','application/json');
    }
    $post = Post::with('user:id,name')->findOrFail($id);
    $json = $post->toJson();
    Redis::setex($k, 60, $json);
    return response()->json($post);
  }

  public function store(Request $req){
    $data = $this->validate($req, ['title'=>'required','content'=>'required']);
    $userId = auth()->user()->id;
    $post = Post::create($data + ['user_id'=>$userId]);

    // invalidate caches
    Redis::del($this->keyAll());
    Redis::del($this->keyOne($post->id));

    return response()->json($post, 201);
  }
}
