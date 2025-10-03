jQuery(document).ready(function($){
	 /*jQuery.getJSON("https://epic.gsfc.nasa.gov/api/natural", function(earthNasaData){
	    var earthNasaNowImage = earthNasaData[0].image;
       	var earthNasaNowDate= earthNasaData[0].date.slice(0, 10).replace("-","/").replace("-","/");
       	var earthNasaNowURL="https://epic.gsfc.nasa.gov/archive/natural/"+earthNasaNowDate+"/jpg/"+earthNasaNowImage+".jpg";
		earthNowImage(earthNasaNowURL)
     });*/
	
	waitForDeepLink();
	
	jQuery("#search-form").submit(function() {
		var query = $('input[name="placeSearch"]').val();
		window.location.href = '#?l='+query;
		return false;
	}); 
	
	jQuery("#accordion").on('click', 'li', function() {
			var currentValue = jQuery(this).text();
			var indexOfCharacter = currentValue.indexOf('(');
			currentValue = currentValue.substring(0, indexOfCharacter != -1 ? indexOfCharacter : currentValue.length);
			currentValue = currentValue.replace(/,/g, '');
			window.location.href = '#?l='+currentValue;
			goToID("main");
    });
	jQuery(".randomButton").on('click',  function() {
		deepLink_coordinatesLat = 45 + Math.floor(Math.random() * 8);
		deepLink_coordinatesLong = 4 + Math.floor(Math.random() * 26);
		maxZoomLevel = 15;
		window.location.href = '#?l='+deepLink_coordinatesLat+","+deepLink_coordinatesLong+",0,0,1,1,"+maxZoomLevel;
	});

	//Remove the first accordion item
	/*if ($('.elementor-accordion').length) {
	   $('.elementor-accordion > .elementor-accordion-item:first-child').remove();
	}*/
});




function newMapStyleHome(url) {
  document.getElementById('home-map').src=url;
  goToID("main");
}

function goToID(id) {
    jQuery('html,body').animate({
        scrollTop: jQuery("#" + id).offset().top
    }, 'slow');
}

/*Google Maps Embed Free and Unlimited*/
jQuery(window).on('hashchange', function(e) {
    waitForDeepLink();
});

var zoomAnimation;
//var bingURL = "https://www.bing.com/maps/embed";
var googleURL = "https://www.google.com/maps/embed/v1/view";
var googlePlaceURL = "https://www.google.com/maps/embed/v1/place";
var maxZoomLevel,
    deepLink_coordinatesLat,
    deepLink_coordinatesLong,
    deepLink_zoom1,
    deepLink_zoom2,
    zoomAnimation1,
    zoomAnimation2,
    latest_coordinatesLat,
    latest_coordinatesLong,
    latest_zoomLevel,
    latest_mapStyle,
    latest_mapType;

function waitForDeepLink() {
	clearInterval(zoomAnimation1);
    var DeepLink = window.location.hash.substring(4); 
    if (DeepLink.charAt(2) == '=') {
        DeepLink = DeepLink.substr(3);
    }
    if (DeepLink.charAt(0) == '/') {
        DeepLink = DeepLink.substr(1);
    }
	console.log("DeepLink.length"+DeepLink.length)
	if(DeepLink.length>0){
		var newDeepLink = new Array();
		newDeepLink = DeepLink.split(",")
		for (a in newDeepLink) {
			if (!isNaN(newDeepLink[a])) {
				newDeepLink[a] = parseFloat(newDeepLink[a]);
			} else {
				newDeepLink[a] = newDeepLink[a];
			}
		}
		console.log(newDeepLink)
		if (newDeepLink.length >= 1 && newDeepLink[0]!="kmark") {
			if (newDeepLink.length == 1) {
				  generatePlaceMap("home-map", newDeepLink[0])
			}else{
				deepLink_coordinatesLat = newDeepLink[0];
				deepLink_coordinatesLong = newDeepLink[1];
				deepLink_zoom1 = 4;
				deepLink_zoom2 = 1;
				maxZoomLevel = newDeepLink[6];
				console.log(maxZoomLevel)
				if (maxZoomLevel > 20) {
					maxZoomLevel = 20;
				}
				zoomAnimation1 = setInterval(myTimerGoogle, 2000);
				//zoomAnimation1 = setInterval(myTimerBing1, 600);
				//zoomAnimation2 = setInterval(myTimerBing2, 300);
			}
		}
		if(typeof generateEmbedMap !== 'undefined' && generateEmbedMap==1){
			 jQuery('#selectable').html('<div id="selectablecode" onclick="selectText(&quot;selectablecode&quot;)">&lt;div class=&quot;earth3dmap-com&quot;&gt;&lt;iframe id=&quot;iframemap&quot; src=&quot;https://maps.google.com/maps?q='+newDeepLink[0]+'&amp;amp;ie=UTF8&amp;amp;iwloc=&amp;amp;output=embed&quot; width=&quot;100%&quot; height=&quot;500&quot; frameborder=&quot;0&quot; scrolling=&quot;no&quot;&gt;&lt;/iframe&gt;&lt;div style=&quot;color: #333; font-size: 14px; font-family: Arial, Helvetica, sans-serif; text-align: right; padding: 10px;&quot;&gt;Map by &lt;a style=&quot;color: #333; text-decoration: underline; font-size: 14px; font-family: Arial, Helvetica, sans-serif; text-align: right;&quot; href=&quot;http://earth3dmap.com/?from=embed&quot; target=&quot;_blank&quot; &gt;Earth3DMap.com&lt;/a&gt;&lt;/div&gt;</div>');
			
			 document.getElementById("home-map").src = googlePlaceURL + "?key=AIzaSyBRPzq9CdVJXTTS6HKGUCGtZ96AGbQLvjI&q=" + newDeepLink[0]  + "&maptype=roadmap";
			console.log("waitForDeepLink");
			return;
		}
	}else{
		if(typeof mapArcGisURL !== 'undefined' && mapArcGisURL==0){
			if (typeof pagePlace == 'undefined'){
				generateMap("home-map", 20, 0, 2, "a", "satellite");
			}else {				
				if (typeof zoomEmbed == 'undefined'){
					generatePlaceMap("home-map", pagePlace);
				}else{
					generatePlaceMapZoom("home-map", pagePlace, zoomEmbed);
				}
				
			}			
		}else{
			generateArcGISmap("home-map");
		}
	}
}

function myTimerGoogle() {
    mapType = "satellite"
    if (deepLink_zoom1 >= maxZoomLevel) {
        deepLink_zoom1 = maxZoomLevel
		console.log(deepLink_zoom1)
        clearInterval(zoomAnimation1);
    }
    generateMap("home-map", deepLink_coordinatesLat, deepLink_coordinatesLong, deepLink_zoom1, "a", mapType)
    deepLink_zoom1 += 7;    
}

/*
function myTimerBing() {
    deepLink_zoom1++;
    if (deepLink_zoom1 > maxZoomLevel) {
        mapType = "d"
        deepLink_zoom1 = maxZoomLevel;
        $("#home-map2").show();
        generateMap("home-map2", deepLink_coordinatesLat, deepLink_coordinatesLong, deepLink_zoom1, "a", mapType)

        clearInterval(zoomAnimation1);
    } else {
        mapType = "s"
        generateMap("home-map", deepLink_coordinatesLat, deepLink_coordinatesLong, deepLink_zoom1, "a", mapType)
    }
    console.log(deepLink_zoom1)
}

function myTimerBing2() {
    deepLink_zoom2++;
    generateMap("home-map", deepLink_coordinatesLat, deepLink_coordinatesLong, deepLink_zoom2, "a", "s")
    if (deepLink_zoom2 == maxZoomLevel) {
        clearInterval(zoomAnimation2);
    }
}*/

function generateMap(mapDivID, coordinatesLat, coordinatesLong, zoomLevel, mapStyle, mapType) {
    /*BING
    //mapStyle a=Satellite h=Hybride r=Roads 
    //mapType s=Static d=Dynamic
    document.getElementById(mapDivID).src = bingURL + "?h=500&w=800&cp=" + coordinatesLat + "~" + coordinatesLong + "&lvl=" + zoomLevel + "&sty=" + mapStyle + "&typ=" + mapType + "&src=SHELL&form=BMEMJS";
    */
    /*Google*/
		document.getElementById(mapDivID).src = googleURL + "?key=AIzaSyBRPzq9CdVJXTTS6HKGUCGtZ96AGbQLvjI&center=" + coordinatesLat + "," + coordinatesLong + "&zoom=" + zoomLevel + "&maptype=" + mapType;

	console.log("generateMap");
    latest_coordinatesLat = coordinatesLat
    latest_coordinatesLong = coordinatesLong
    latest_zoomLevel = zoomLevel
    latest_mapStyle = mapStyle
    latest_mapType = mapType
}


function generatePlaceMap(mapDivID, place) {
    /*Google*/

	mapType = "satellite";
    document.getElementById(mapDivID).src = googlePlaceURL + "?key=AIzaSyBRPzq9CdVJXTTS6HKGUCGtZ96AGbQLvjI&q=" + place  + "&maptype=" + mapType;
	console.log("generatePlaceMap");

}

function generatePlaceMapZoom(mapDivID, place, zoom) {
    /*Google*/
	mapType = "satellite";
    document.getElementById(mapDivID).src = googlePlaceURL + "?key=AIzaSyBRPzq9CdVJXTTS6HKGUCGtZ96AGbQLvjI&q=" + place  + "&maptype=" + mapType + "&zoom=" + zoom;
	console.log("generatePlaceMapZoom");

}
	
function generateArcGISmap(mapDivID) {
    document.getElementById(mapDivID).src = mapArcGisURL;
}
/*
function earthNowImage(imageURL){
	 document.getElementById("earth-now-image").style.backgroundImage = "url('"+imageURL+"')"; 
}*/