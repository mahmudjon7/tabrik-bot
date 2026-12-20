package main

import (
	"encoding/json"
	"testing"
)

func TestTaxminiyJoySaqlanmaydi(t *testing.T) {
	a := newTestApp(t)
	headers := map[string]string{"X-Guest": ownerGuest}
	for link, keep := range map[string]bool{
		"":                                    false,
		"https://maps.google.com/?q=Tashkent": false,
		"https://www.google.com/maps/search/?api=1&query=Oqsaroy":                          false,
		"https://yandex.uz/maps/?text=Oqsaroy":                                             false,
		"https://yandex.uz/maps/?ll=69.240562,41.311081&z=12":                              false,
		"https://www.google.com/maps/@41.311081,69.240562,12z":                             false,
		"https://maps.google.com/?q=41.311081,69.240562":                                   true,
		"https://yandex.uz/maps/?pt=69.240562,41.311081&z=17":                              true,
		"https://yandex.uz/maps/?whatshere%5Bpoint%5D=69.240562%2C41.311081":               true,
		"https://www.google.com/maps/place/X/@40.1,60.1,17z/data=!3d41.311081!4d69.240562": true,
		"https://maps.app.goo.gl/AbC123":                                                   true,
		"https://yandex.uz/maps/-/CDabc":                                                   true,
		"https://yandex.uz/maps/org/oqsaroy/123/":                                          true,
		"https://maps.google.com/?q=Oqsaroy&ftid=0x1:0x2":                                  true,
	} {
		want := ""
		if keep {
			want = link
		}
		for _, kind := range []string{"invite", "wedding"} {
			body, _ := json.Marshal(map[string]any{"kind": kind, "theme": "safir-oltin", "data": map[string]any{
				"map": link, "venue": "Oqsaroy", "invite": map[string]any{"names": "A va B", "venue": "Oqsaroy", "mapUrl": link}}})
			code, out := a.do("POST", "/api/cards", string(body), headers)
			if code != 200 {
				t.Fatalf("%s: %d %v", kind, code, out)
			}
			c, err := a.store.Card(out["id"].(string))
			if err != nil {
				t.Fatal(err)
			}
			got, venue := c.Data.Map, c.Data.Venue
			if kind == "invite" {
				got, venue = c.Data.Invite.MapURL, c.Data.Invite.Venue
			}
			if got != want || venue != "Oqsaroy" {
				t.Errorf("%s %q: xarita %q, manzil %q", kind, link, got, venue)
			}
		}
	}
}
