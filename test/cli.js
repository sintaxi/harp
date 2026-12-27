var should      = require("should")
var axios       = require("axios")
var path        = require("path")
var spawn       = require("child_process").spawn

describe("cli", function(){
  var bin         = path.join(__dirname, "../bin/harp")
  var projectPath = path.join(__dirname, "apps/basic")
  var child

  // resolves once the server prints its url
  var serve = function(args){
    return new Promise(function(resolve, reject){
      var output = ""
      child = spawn(process.execPath, [bin, projectPath].concat(args))
      child.on("exit", function(){ reject(new Error("harp exited: " + output)) })
      child.stdout.on("data", function(data){
        output += data
        if (/http:\/\/localhost:\d+/.test(output)) resolve(output)
      })
    })
  }

  afterEach(function(){
    child.removeAllListeners("exit")
    child.kill()
  })

  ;["--port", "-p"].forEach(function(flag){
    it("should listen on the port given with " + flag, function(){
      return serve([flag, "8119"]).then(function(output){
        output.should.containEql("http://localhost:8119/")
        return axios.get("http://localhost:8119/globals.json")
      }).then(function(r){
        r.status.should.eql(200)
      })
    })
  })
})
