const cl = console.log;

const productcontainer = document.getElementById('productcontainer')
const ProductForm = document.getElementById('ProductForm')
const titlecontrol = document.getElementById('title')
const imagescontrol = document.getElementById('images')
const pricecontrol = document.getElementById('price')
const descriptioncontrol = document.getElementById('description')
const ratingcontrol = document.getElementById('rating')
const addprobtn = document.getElementById('addprobtn')
const updateprobtn = document.getElementById('updateprobtn')
const spinner = document.getElementById('spinner')

function snackbar(msg,icon){
    Swal.fire({
        title : msg,
        icon : icon ,
        timer : 3000
    })
}
function togglespinner(){
    spinner.classList.toggle('d-none')
}

let base_url = `https://dummyjson.com`;
let Product_url = `${base_url}/products`;

function makeapicall(method_name, apiurl, msgbody = null, cbfunc) {
    togglespinner();
    let xhr = new XMLHttpRequest();
    xhr.open(method_name, apiurl, true);
    xhr.send(msgbody)
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            if (method_name === 'POST') {
                let productArray = { ...JSON.parse(msgbody), ...res }
                cbfunc(productArray)
                return
            }
            if (method_name === 'PATCH') {
                cbfunc(JSON.parse(msgbody))
                return
            }
            cbfunc(res)
        }else{
            togglespinner();
            snackbar(`Something Went Wrong !!!`,'error')
        }
    }
}
makeapicall('GET', Product_url, null, createcard)

//read

function createcard(arr) {
    let productArray = arr.products
    let result = ''
    for (let i = productArray.length - 1; i >= 0; i--) {
        result += `
          <div class="col-md-4 mb-3" id="${productArray[i].id}">
            <div class="card h-100">
                <div class="card-header">
                      <h6>${productArray[i].title}</h6>  
                    
                  <img class="w-100" src="${productArray[i].images[0]}" alt="">
         
                        
                </div>
                <div class="card-body">
                    <p>${productArray[i].description}</p>
                </div>
              
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="editprod(this)" class="btn btn-primary">Edit</button>
                    <button onclick="removeprod(this)" class="btn btn-danger">Delete</button>
                </div>
            </div>
        </div>

    `
    }
    productcontainer.innerHTML = result
    togglespinner()
    
}

//submit

function onsubmitpro(eve) {
    eve.preventDefault();
    let productsobj = {
        title: titlecontrol.value,
        price: pricecontrol.value,
        images: imagescontrol.value,
        description: descriptioncontrol.value,
        rating: ratingcontrol.value
    }


    ProductForm.reset()
    cl(productsobj);

    makeapicall('POST', `${base_url}/products/add`, JSON.stringify(productsobj), createprocard)

}

function createprocard(obj) {
    let col = document.createElement('div')
    col.className = 'col-md-4'
    col.id = obj.id
    col.innerHTML = `<div class="card h-100">
                <div class="card-header">
                      <h6>${obj.title}</h6>  
                    
                  <img class="w-100" src="${obj.images}" alt="">
         
      
                </div>
                <div class="card-body">
                    <p>${obj.description}</p>
                </div>
              
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="editprod(this)" class="btn btn-primary">Edit</button>
                    <button onclick="removeprod(this)" class="btn btn-danger">Delete</button>
                </div>
            </div>`
    productcontainer.prepend(col)
    togglespinner()
    snackbar(`The New product Is Added Successfully !!`,'success')
}

//edit


function editprod(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id;
    cl(EDIT_ID)
    localStorage.setItem("EDIT_ID", EDIT_ID)
    let EDIT_URL = `${base_url}/products/${EDIT_ID}`
    makeapicall('GET', EDIT_URL, null, patchproductcard)
}

function patchproductcard(obj) {

    titlecontrol.value = obj.title,
        pricecontrol.value = obj.price,
        imagescontrol.value = obj.images,
        descriptioncontrol.value = obj.description,
        ratingcontrol.value = obj.rating

    updateprobtn.classList.remove('d-none')
    addprobtn.classList.add('d-none')

    togglespinner();


}
//update

function updateproduct(eve) {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${base_url}/products/${UPDATE_ID}`

    let UPDATED_OBJ = {
        title: titlecontrol.value,
        price: pricecontrol.value,
        images: imagescontrol.value,
        description: descriptioncontrol.value,
        rating: ratingcontrol.value,
        id: UPDATE_ID
    }

    makeapicall('PATCH', UPDATE_URL, JSON.stringify(UPDATED_OBJ), createupdatecards)

}

function createupdatecards(obj) {
    let col = document.getElementById(obj.id)
    let h6 = col.querySelector(".card-header h6")
    let p = col.querySelector(".card-body p")

    h6.innerText = obj.title,
        p.innerText = obj.description

    ProductForm.reset();

    updateprobtn.classList.add("d-none")
    addprobtn.classList.remove("d-none")
    togglespinner();
    snackbar(`The Product is Updated Successfully !!!`,'success')
}



//remove

function removeprod(ele) {
    let REMOVE_ID = ele.closest(".col-md-4").id;
     cl(REMOVE_ID)
    localStorage.setItem("REMOVE_ID", REMOVE_ID)
    Swal.fire({
        title: "Are You Sure Do You Want To Delete This?",

        showCancelButton: true,
        confirmButtonText: "remove",

    }).then((result) => {
        if (result.isConfirmed) {
            let REMOVE_URL = `${base_url}/products/${REMOVE_ID}`

            makeapicall("DELETE", REMOVE_URL, null, deletecard)

        }
    });

}

function deletecard(obj) {
    let REMOVE_ID = localStorage.getItem("REMOVE_ID")
    localStorage.removeItem("REMOVE_ID")
     let card = document.getElementById(REMOVE_ID)
     card.remove()
     togglespinner();
     snackbar(`The Given Produt Is Deleted Successfully !!!`,'success')


}

ProductForm.addEventListener('submit', onsubmitpro)
updateprobtn.addEventListener('click', updateproduct)

