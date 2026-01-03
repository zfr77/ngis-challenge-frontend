 - https://developers.google.com/codelabs/maps-platform/maps-platform-101-react-js

 This was used to get the basic code of drawing a map and later for adding markers.
 This code was taken directly from the page, and later modified:
 ```
 const App = () => (
 <APIProvider apiKey={'Your API key here'} onLoad={() => console.log('Maps API has loaded.')}>
   <Map
      defaultZoom={13}
      defaultCenter={ { lat: -33.860664, lng: 151.208138 } }
      onCameraChanged={ (ev: MapCameraChangedEvent) =>
        console.log('camera changed:', ev.detail.center, 'zoom:', ev.detail.zoom)
      }>
   </Map>
 </APIProvider>
);
```

```
const PoiMarkers = (props: {pois: Poi[]}) => {
  return (
    <>
      {props.pois.map( (poi: Poi) => (
        <AdvancedMarker
          key={poi.key}
          position={poi.location}>
        <Pin background={'#FBBC04'} glyphColor={'#000'} borderColor={'#000'} />
        </AdvancedMarker>
      ))}
    </>
  );
};
```

- https://developers.google.com/maps/documentation/javascript/infowindows

Used for creating Infowindows that display store information.

- https://stackoverflow.com/questions/42525595/google-map-react-not-appearing

Used the above to finally figure out why the map wasn't appearing. Added this code based on it

```
    <style>
      body {
        margin: 0;
        font-family: sans-serif;
      }
      #app {
        width: 100vw;
        height: 100vh;
      }
    </style>
```

 - https://stackoverflow.com/questions/8902829/disable-click-behavior-of-poi-markers-in-google-maps-js-api

 Used to figure out how to disable clicking on other objects on the map. It looked a bit ugly when you could just click on anything

 `clickableIcons={false}`

 - https://www.reddit.com/r/reactjs/comments/iltrvn/what_is_useref_for_when_should_i_use_it/
https://medium.com/@titoadeoye/react-hooks-useref-with-practical-examples-9ce71ad38d73

Used to read up on how to use `useRef`, which was used to anchor infowindows to map markers so they appear above them, as per Chat GPT's suggestion (see below)

- ChatGPT

ChatGPT was used to create the CSS code so the buttons look better

```
ul {
  list-style: none;      /* remove bullets */
  padding: 0;            /* remove default padding */
  margin: 0 0 12px 0;    /* optional spacing below the list */
}

ul li {
  padding: 8px 10px;     /* make clickable area bigger */
  margin-bottom: 4px;    /* space between items */
  cursor: pointer;       /* pointer cursor on hover */
  border-radius: 6px;    /* slightly rounded corners */
  transition: background-color 0.15s ease, transform 0.05s ease; /* smooth hover */
}

ul li:hover {
  background-color: #f0f0f0; /* subtle hover effect */
}

ul li:active {
  transform: scale(0.98);    /* click “press” effect */
}

ul li.selected {
  background-color: #e6f4ea; /* highlight selected item */
  font-weight: 600;
}

```

It also suggested to use `useRef` and `anchor` to have the infowindows be displayed above the markers, regardless of zoom level.

It was also used to generate sample JSON for stores, and was also used to generate all the JSDoc annotations. They were of course verified after being generated.
 
