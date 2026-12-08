# CampusLostAndFound

Mobile Application Development - Practical 09

This is a simple campus lost and found app made with Expo and React Native. In the earlier labs we saved data on the phone with AsyncStorage and SQLite, but in this lab the data is saved in a cloud database, Firebase Cloud Firestore. Because of that, every phone that uses the app sees the same list.

We made a Firebase project called CampusLostAndFound, created a Firestore database in test mode and registered a web app to get the config keys. The Firebase setup is in src/config/firebaseConfig.ts. All the Firestore code is in src/services/itemService.ts. It has addItem to add a notice, subscribeToItems to read the lost_items collection live with onSnapshot, updateItem and toggleItemStatus to update a notice, and deleteItem to delete it.

In the app the top shows how many items are Lost and how many are Found. You can filter the list with the All, Lost and Found chips. Press + Post to open the form, pick Lost or Found, enter the item name, location and contact number, and publish it to the cloud. Each card has a button to mark it as Found or Lost, an edit button that opens the same form as Edit Notice, and a delete button that asks for confirmation with the item name. When something changes in Firestore the list updates right away without refreshing.

To run the app:

```
npm install
npx expo start -c
```

Then scan the QR code with Expo Go.

Output screens:

| Home Screen | Post New Notice | Edit Notice | Delete Confirmation |
|---|---|---|---|
| <img src="Output_Screens/Screen_01.jpeg" width="200"> | <img src="Output_Screens/Screen_02.jpeg" width="200"> | <img src="Output_Screens/Screen_03.jpeg" width="200"> | <img src="Output_Screens/Screen_04.jpeg" width="200"> |

Firestore after adding a found item:

<img src="Output_Screens/Screen_05.png" width="600">

Firestore after adding a lost item:

<img src="Output_Screens/Screen_06.png" width="600">

Firestore after changing the lost item to found:

<img src="Output_Screens/Screen_07.png" width="600">
