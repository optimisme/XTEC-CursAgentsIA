# Test prompts

Write one text per request. The form is filled with two function calls: `get_location_by_name` and `fill_item_form`.

## The form is filled

```text
We have 12 Cat6 patch cables of 2 meters in cabinet A, shelf 1
Add 3 crimping tools to drawer 2 of cabinet B, one of them is damaged
There are two brand new access points on the teacher desk
```

After each text, press **Add to inventory** to save the item and start the next one.

## The model saves the item

With the form filled, ask for it:

```text
Add it to the inventory
```

Or fill and save with a single request (three function calls):

```text
Put a new 24-port switch in rack 1 and save it
```

With an empty form, `Add it to the inventory` saves nothing and the model asks for the material.

## One field is corrected

Send these after one of the texts above:

```text
Change the quantity to 5
Clear the form
```

## The model reads the inventory

```text
Where are the cable testers?
How many switches do we have?
```

The model calls `find_item` and answers with what the server returns. The form does not change.

## A saved item is changed or removed

```text
We now have 8 cable testers
Move the RJ45 connectors to cabinet B drawer 2
Remove the 8-port switches from the inventory
```

The model calls `find_item` to get the id, then `update_item` or `remove_item`. Moving also needs `get_location_by_name`.

## The server rejects the call

```text
Store 0 routers in rack 1
Put 4 access points in the red box
```

The first one has a quantity below 1; the second one names a place that does not exist. The model explains what is wrong.

## No function is called

```text
Everything is tidy now
What is the weather like?
```
